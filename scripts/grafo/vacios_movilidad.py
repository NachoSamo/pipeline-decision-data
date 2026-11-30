"""Grupos de problemas de movilidad, soluciones cercanas y vacíos (parte C de la v2).

Entrada: data/resultados/v2-movilidad/movilidad_clasificado_revisado.parquet (relevante == True).
- Cada nota relevante trae `problema` (también las de tipo solución, como contexto) y, si es solución
  o ambas, `solucion`.
- Embeddings de Qwen3-Embedding-0.6B en CPU: los problemas como consulta ("qué soluciones atacan
  esto") y las soluciones como documentos, en el mismo espacio.
- Grupos: clustering aglomerativo por coseno sobre los problemas.
- Cada grupo cuenta su demanda (notas de tipo problema o ambas) y su oferta (notas de tipo solución
  cuyo problema cae en el grupo), y busca las soluciones más parecidas a su centro, de todo el dataset.
- Vacío relativo: un grupo con al menos 3 notas de demanda y menos oferta propia que demanda (más denuncia
  que solución publicada). La similitud con la solución más cercana se informa, pero no decide: con este
  modelo las similitudes quedan comprimidas entre 0,59 y 0,78 y no separan bien.

    python scripts/grafo/vacios_movilidad.py --selfcheck
    python scripts/grafo/vacios_movilidad.py [--umbral-grupo 0.35] [--min-notas 3] [--min-demanda 3]

Salida en data/resultados/v2-movilidad/vacios/: embeddings (caché), grupos.parquet e informe.md.
"""

import argparse
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parents[2]
ENTRADA = RAIZ / "data/resultados/v2-movilidad/movilidad_clasificado_revisado.parquet"
SALIDA = RAIZ / "data/resultados/v2-movilidad/vacios"
MODELO = "Qwen/Qwen3-Embedding-0.6B"
INSTRUCCION = "Instruct: Dado un problema de movilidad urbana, encontrar soluciones que lo resuelvan\nQuery: "
ALCANCES = ["CORDOBA_LOCAL", "ARGENTINA_NACIONAL", "LATAM_REGIONAL", "INTERNACIONAL_GLOBAL"]


def texto(v):
    return "" if v is None or (isinstance(v, float) and pd.isna(v)) else str(v).strip()


def embeber(textos, consulta, cache):
    """Embeddings normalizados, con caché en .npy (se recalcula si cambia la cantidad de textos)."""
    if cache.exists():
        e = np.load(cache)
        if len(e) == len(textos):
            return e
    from sentence_transformers import SentenceTransformer

    modelo = SentenceTransformer(MODELO, device="cpu")
    e = modelo.encode(textos, prompt=INSTRUCCION if consulta else None, batch_size=32,
                      normalize_embeddings=True, show_progress_bar=True)
    np.save(cache, e)
    return e


def agrupar(emb, umbral):
    """Aglomerativo por coseno, enlace promedio: une mientras la distancia media sea menor al umbral."""
    from sklearn.cluster import AgglomerativeClustering

    return AgglomerativeClustering(n_clusters=None, metric="cosine", linkage="average",
                                   distance_threshold=umbral).fit_predict(emb)


def resumir(prob, emb_p, sol, emb_s, etiquetas, min_notas, min_demanda):
    """Una fila por grupo con al menos min_notas notas."""
    filas = []
    for g in sorted(set(etiquetas)):
        idx = np.where(etiquetas == g)[0]
        if len(idx) < min_notas:
            continue
        centro = emb_p[idx].mean(0)
        centro /= np.linalg.norm(centro)
        medoide = idx[np.argmax(emb_p[idx] @ centro)]
        sims = emb_s @ centro
        top = np.argsort(-sims)[:5]
        sub = prob.iloc[idx]
        demanda = sub[sub["tipo"].isin(["problema", "ambas"])]
        oferta = sub[sub["tipo"].isin(["solucion", "ambas"])]
        filas.append({
            "grupo": int(g),
            "problema_tipo": prob.iloc[medoide]["problema"],
            "notas": len(idx),
            "demanda": len(demanda),
            "oferta_propia": len(oferta),
            "sim_solucion_max": float(sims[top[0]]),
            "soluciones_cercanas": [sol.iloc[i]["solucion"] for i in top],
            "alcance_demanda": dict(Counter(demanda["alcance"])),
            "alcance_oferta": dict(Counter(oferta["alcance"])),
            "ubicaciones": [u for u, _ in Counter(sub["ubicacion"].dropna()).most_common(3)],
            "categorias": [c for c, _ in Counter(c for l in sub["categorias_problema"].dropna() for c in l).most_common(2)],
            "ids": list(sub["id"]),
        })
    df = pd.DataFrame(filas)
    if len(df):
        df["vacio"] = (df["demanda"] >= min_demanda) & (df["oferta_propia"] < df["demanda"])
        df = df.sort_values(["vacio", "demanda"], ascending=False).reset_index(drop=True)
    return df


def territorio(df):
    """Por alcance: demanda total, grupos con demanda y grupos donde la oferta propia no tiene ese alcance."""
    filas = []
    for a in ALCANCES:
        con = df[df["alcance_demanda"].map(lambda d: d.get(a, 0) > 0)]
        filas.append({
            "alcance": a,
            "demanda": int(df["alcance_demanda"].map(lambda d: d.get(a, 0)).sum()),
            "grupos_con_demanda": len(con),
            "sin_oferta_del_mismo_alcance": int(con["alcance_oferta"].map(lambda d: d.get(a, 0) == 0).sum()),
            "vacios": int(con["vacio"].sum()),
        })
    return pd.DataFrame(filas)


def informe(df, terr, n_prob, n_sol, umbral, min_notas, min_demanda):
    vac = df[df["vacio"]]
    L = ["# Problemas, soluciones y vacíos · movilidad v2", "",
         f"Generado el {datetime.now():%d/%m/%Y %H:%M} con `scripts/grafo/vacios_movilidad.py`, sobre "
         f"`movilidad_clasificado_revisado.parquet`. Embeddings de {MODELO} en CPU.", "",
         f"- {n_prob} problemas (el campo `problema` de cada nota relevante) y {n_sol} soluciones.",
         f"- Grupos: aglomerativo por coseno, distancia media < {umbral}. Se muestran los de {min_notas} notas o más: "
         f"{len(df)} grupos, que cubren {int(df['notas'].sum())} notas.",
         "- **Demanda:** notas de tipo problema o ambas. **Oferta propia:** notas de tipo solución o ambas cuyo problema "
         "cae en el grupo.",
         f"- **Vacío relativo:** {min_demanda} o más notas de demanda y menos oferta propia que demanda. Es relativo a "
         "estas noticias: que una solución no aparezca no quiere decir que no exista. La columna Sim. máx. es la "
         "similitud con la solución más parecida de todo el dataset; con este modelo queda entre 0,59 y 0,78, así "
         "que sirve para ordenar, no como umbral.",
         "- **Ojo:** Qwen a veces escribió el nombre de la categoría como problema (\"Emisiones y flota obsoleta\"). "
         "Esas notas forman grupos grandes y genéricos, casi todos de oferta.", "",
         f"## Vacíos ({len(vac)})", ""]
    L += _tabla(vac) if len(vac) else ["Ningún grupo cumple la definición con este umbral.", ""]
    L += ["## Por alcance", "",
          "| Alcance | Notas de demanda | Grupos con demanda | Sin oferta del mismo alcance | Vacíos |", "|---|---:|---:|---:|---:|"]
    L += [f"| {r.alcance} | {r.demanda} | {r.grupos_con_demanda} | {r.sin_oferta_del_mismo_alcance} | {r.vacios} |"
          for r in terr.itertuples()]
    L += ["", "## Grupos con más demanda", ""]
    L += _tabla(df[~df["vacio"]].sort_values("demanda", ascending=False).head(25))
    L += ["## Grupos donde la oferta propia supera a la demanda", ""]
    L += _tabla(df[df["oferta_propia"] > df["demanda"]].sort_values("oferta_propia", ascending=False).head(15))
    return "\n".join(L) + "\n"


def _tabla(df):
    L = ["| Grupo | Problema representativo | Notas | Demanda | Oferta | Sim. máx. | Solución más cercana | Alcance de la demanda | Ubicaciones |",
         "|---:|---|---:|---:|---:|---:|---|---|---|"]
    for r in df.itertuples():
        limpio = lambda s: str(s).replace("|", "/").replace("\n", " ")
        L.append(f"| {r.grupo} | {limpio(r.problema_tipo)[:140]} | {r.notas} | {r.demanda} | {r.oferta_propia} | "
                 f"{r.sim_solucion_max:.2f} | {limpio(r.soluciones_cercanas[0])[:110]} | "
                 f"{', '.join(f'{k}: {v}' for k, v in r.alcance_demanda.items())} | {limpio(', '.join(r.ubicaciones))} |")
    return L + [""]


def main(a):
    df = pd.read_parquet(ENTRADA)
    rel = df[df["relevante"] == True].copy()  # noqa: E712
    prob = rel[rel["problema"].map(texto) != ""].reset_index(drop=True)
    sol = rel[rel["tipo"].isin(["solucion", "ambas"]) & (rel["solucion"].map(texto) != "")].reset_index(drop=True)
    SALIDA.mkdir(parents=True, exist_ok=True)
    emb_p = embeber(prob["problema"].map(texto).tolist(), True, SALIDA / "emb_problemas.npy")
    emb_s = embeber(sol["solucion"].map(texto).tolist(), False, SALIDA / "emb_soluciones.npy")
    etiquetas = agrupar(emb_p, a.umbral_grupo)
    grupos = resumir(prob, emb_p, sol, emb_s, etiquetas, a.min_notas, a.min_demanda)
    terr = territorio(grupos)
    grupos.to_parquet(SALIDA / "grupos.parquet", index=False)
    pd.DataFrame({"id": prob["id"], "grupo": etiquetas}).to_parquet(SALIDA / "grupo_por_nota.parquet", index=False)
    (SALIDA / "informe.md").write_text(informe(grupos, terr, len(prob), len(sol), a.umbral_grupo, a.min_notas,
                                               a.min_demanda), encoding="utf-8")
    print(f"{len(prob)} problemas, {len(sol)} soluciones, {len(set(etiquetas))} grupos, {len(grupos)} con "
          f">= {a.min_notas} notas, {int(grupos['vacio'].sum())} vacíos. Informe en {SALIDA / 'informe.md'}")


def selfcheck():
    # Dos grupos de problemas: el A tiene una solución pegada, el B no tiene nada cerca.
    rng = np.random.default_rng(0)
    ea, eb, es = np.eye(3)
    emb_p = np.vstack([ea + rng.normal(0, .01, 3) for _ in range(3)] + [eb + rng.normal(0, .01, 3) for _ in range(3)])
    emb_p /= np.linalg.norm(emb_p, axis=1, keepdims=True)
    emb_s = np.vstack([ea, es])
    prob = pd.DataFrame({"id": list("abcdef"), "problema": list("abcdef"),
                         "tipo": ["problema", "solucion", "problema", "problema", "problema", "ambas"],
                         "alcance": ["CORDOBA_LOCAL"] * 6, "ubicacion": [None] * 6,
                         "categorias_problema": [[]] * 6})
    sol = pd.DataFrame({"solucion": ["sol A", "sol otra"]})
    et = agrupar(emb_p, 0.3)
    assert len(set(et[:3])) == 1 and len(set(et[3:])) == 1 and et[0] != et[3]
    g = resumir(prob, emb_p, sol, emb_s, et, 3, 3).set_index("problema_tipo")
    ga, gb = g.loc[g.index[g.index.isin(list("abc"))][0]], g.loc[g.index[g.index.isin(list("def"))][0]]
    assert ga["oferta_propia"] == 1 and not ga["vacio"] and ga["soluciones_cercanas"][0] == "sol A"
    assert gb["oferta_propia"] == 1 and gb["vacio"]  # 3 de demanda ("ambas" cuenta como las dos) y 1 de oferta
    g = resumir(prob, emb_p, sol, emb_s, et, 3, 4)
    assert g["vacio"].sum() == 0  # con mínimo de 4 notas de demanda, ninguno
    t = territorio(resumir(prob, emb_p, sol, emb_s, et, 3, 3)).set_index("alcance")
    assert t.loc["CORDOBA_LOCAL", "vacios"] == 1 and t.loc["CORDOBA_LOCAL", "demanda"] == 5
    print("selfcheck ok")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--selfcheck", action="store_true")
    ap.add_argument("--umbral-grupo", type=float, default=0.35, help="distancia coseno media máxima dentro de un grupo")
    ap.add_argument("--min-notas", type=int, default=3, help="notas mínimas para mostrar un grupo")
    ap.add_argument("--min-demanda", type=int, default=3, help="notas de demanda mínimas para un vacío")
    a = ap.parse_args()
    selfcheck() if a.selfcheck else main(a)
