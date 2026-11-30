"""Grafo de movilidad v2 para la web: grupos de problemas, soluciones cercanas y vacíos.

Usa lo que ya generó scripts/grafo/vacios_movilidad.py en data/resultados/v2-movilidad/vacios/:
- grupo_por_nota.parquet: el grupo de cada nota de problema (no vuelve a agrupar).
- emb_*.npy: embeddings cacheados (si faltan, embeber() los recalcula).
Escribe deploy/public/data/v2-movilidad.json con el contrato de scripts/grafo/exportar_web.py y actualiza index.json.

Nodos: un Grupo por grupo de 3 notas o más, y un Solucion por cada solución en el top 5 de algún grupo.
Aristas: SOLUCION_CERCANA de solución a grupo, con peso = similitud coseno entre la solución y el centro del grupo.
Las categorías no son nodos: son un atributo para el filtro de la web.

    python scripts/grafo/grafo_movilidad.py
"""

import json
import re
import sys
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts" / "grafo"))
from vacios_movilidad import ENTRADA, SALIDA, embeber, resumir, texto  # noqa: E402
from exportar_web import DIR_DATA, actualizar_indice, validar  # noqa: E402

ARCHIVO = "v2-movilidad.json"
GATE = SALIDA.parent / "gate2-revisado" / "gate-informe.md"
TOP_SOLUCIONES = 5
MIN_NOTAS = 3
MIN_DEMANDA = 3
FECHA_ANALISIS = "2026-11-30"  # fecha del informe de vacíos

# Mismas categorías que CATEGORIAS_PROBLEMA y CATEGORIAS_SOLUCION de scripts/clasificacion/clasificar_vllm.py,
# con el nombre que se muestra en la web (el de docs/v2-movilidad/README.md).
CAT_PROBLEMA = {
    "CONGESTION_Y_DEMORAS": "Congestión y demoras",
    "EMISIONES_Y_FLOTA_OBSOLETA": "Emisiones y flota obsoleta",
    "DEFICIT_TRANSPORTE_PUBLICO": "Déficit de transporte público",
    "FALTA_INFRAESTRUCTURA_CICLISTA_PEATONAL": "Falta de infraestructura ciclista y peatonal",
    "OTRO_PROBLEMA_MOVILIDAD": "Otro",
}
CAT_SOLUCION = {
    "ELECTROMOVILIDAD_Y_BUSES_ELECTRICOS": "Electromovilidad y buses eléctricos",
    "INFRAESTRUCTURA_BICICLETAS_Y_PEATONAL": "Infraestructura de bicicletas y peatonal",
    "SISTEMAS_INTELIGENTES_TRANSITO_ITS": "Sistemas inteligentes de tránsito",
    "REDES_FERROVIARIAS_Y_SUBTE": "Redes ferroviarias y subte",
    "OTRA_SOLUCION_MOVILIDAD": "Otra",
}
NOMBRES_CATEGORIA = {n.lower() for n in [*CAT_PROBLEMA.values(), *CAT_SOLUCION.values()]}

# Títulos de grupo que salen en portugués, con su traducción revisada. Cada clave tiene que aparecer en
# el build: si no, falla (así una regeneración no deja un título sin traducir sin avisar).
# Títulos breves (3 a 7 palabras) para los grupos que aparecen en los rankings, escritos a mano.
TITULOS_BREVES = json.loads((Path(__file__).resolve().parent / "titulos_breves_movilidad.json").read_text(encoding="utf-8"))
TRADUCCIONES = json.loads((Path(__file__).resolve().parent / "traducciones_movilidad.json").read_text(encoding="utf-8"))


def fmt(n) -> str:
    """Número con separador de miles en español: 23203 -> 23.203."""
    return f"{int(n):,}".replace(",", ".")


def num_de_gate(md: str, etiqueta: str) -> float:
    """Lee la primera cifra de la fila de la tabla del gate: '| Etiqueta | 0,67 (42 de 63) |'."""
    fila = re.search(rf"^\|\s*{re.escape(etiqueta)}\s*\|\s*([^|]+)\|", md, re.MULTILINE)
    if not fila:
        raise ValueError(f"No encontré '{etiqueta}' en {GATE}")
    return float(re.search(r"\d+(?:,\d+)?", fila.group(1)).group(0).replace(",", "."))


def calidad_desde_gate() -> dict:
    """Cifras de calidad del gate de Qwen + Haiku (medidas, no escritas a mano)."""
    md = GATE.read_text(encoding="utf-8")
    tipo = re.search(r"^\|\s*Tipo, en relevantes para los dos\s*\|[^(]*\((\d+) %\)", md, re.MULTILINE)
    return {
        "recall": num_de_gate(md, "Relevancia: recall"),
        "precision": num_de_gate(md, "Relevancia: precisión"),
        "kappa": num_de_gate(md, "Relevancia: kappa"),
        "tipo_acuerdo": int(tipo.group(1)) / 100,
        "categorias_jaccard": num_de_gate(md, "Categorías (Jaccard)"),
        "referencia_notas": int(re.search(r"\((\d+) notas\)", md).group(1)),
        "fuente": str(GATE.relative_to(RAIZ)).replace("\\", "/"),
        "nota": "La referencia la armó Haiku con la misma guía: parte del acuerdo puede venir de compartir el criterio. Las cifras son optimistas.",
    }


def fecha_iso(x) -> str:
    return "" if pd.isna(x) else pd.Timestamp(x).date().isoformat()


def lista(x) -> list:
    """Columna de listas de parquet: puede venir como array de numpy o como None."""
    return [] if x is None else list(x)


def build() -> dict:
    df = pd.read_parquet(ENTRADA)
    rel = df[df["relevante"] == True].copy()  # noqa: E712
    prob = rel[rel["problema"].map(texto) != ""].reset_index(drop=True)
    sol = rel[rel["tipo"].isin(["solucion", "ambas"]) & (rel["solucion"].map(texto) != "")].reset_index(drop=True)
    assert prob["id"].is_unique, "ids de problema repetidos"

    emb_p = embeber(prob["problema"].map(texto).tolist(), True, SALIDA / "emb_problemas.npy")
    emb_s = embeber(sol["solucion"].map(texto).tolist(), False, SALIDA / "emb_soluciones.npy")
    assert len(emb_p) == len(prob) and len(emb_s) == len(sol), "la caché de embeddings no coincide con el parquet"

    gpn = pd.read_parquet(SALIDA / "grupo_por_nota.parquet")
    por_id = dict(zip(gpn["id"], gpn["grupo"]))
    etiquetas = np.array([por_id[i] for i in prob["id"]])

    grupos = resumir(prob, emb_p, sol, emb_s, etiquetas, MIN_NOTAS, MIN_DEMANDA)
    assert len(grupos) == len(pd.read_parquet(SALIDA / "grupos.parquet")), "no coincide con grupos.parquet"

    nodos, aristas, cats_usadas = [], [], set()
    solucion_ids = set()
    traducidas = set()

    def traducir(original: str) -> str:
        if original in TRADUCCIONES:
            traducidas.add(original)
            return TRADUCCIONES[original]
        return original

    orden_vacios = {}
    for _, g in grupos[grupos["vacio"]].sort_values("demanda", ascending=False).iterrows():
        orden_vacios[int(g["grupo"])] = len(orden_vacios) + 1

    for _, g in grupos.iterrows():
        gid = int(g["grupo"])
        idx = np.where(etiquetas == gid)[0]
        centro = emb_p[idx].mean(0)
        centro /= np.linalg.norm(centro)
        sims = emb_s @ centro
        top = np.argsort(-sims)[:TOP_SOLUCIONES]

        sub = prob.iloc[idx]
        cats = [CAT_PROBLEMA.get(c, c) for c, _ in Counter(c for l in sub["categorias_problema"] for c in lista(l)).most_common()]
        ubic = [u for u, _ in Counter(sub["ubicacion"].dropna()).most_common(5)]  # las 5 más frecuentes
        original = g["problema_tipo"]
        generico = "_" in original or original.strip().lower() in NOMBRES_CATEGORIA
        cats_usadas.update(cats)
        nodos.append({
            "id": f"G_{gid}", "tipo": "Grupo", "etiqueta": traducir(original), "descripcion": "",
            "categoria": cats[0] if cats else "", "ubicacion": ubic[0] if ubic else "",
            "fuente": "", "fecha": "", "url_fuente": "",
            "destacado": "vacio" if g["vacio"] else None,
            "puesto": orden_vacios.get(gid), "score": int(g["demanda"] - g["oferta_propia"]),
            "notas": int(g["notas"]), "demanda": int(g["demanda"]), "oferta_propia": int(g["oferta_propia"]),
            "alcance_demanda": dict(g["alcance_demanda"]), "categorias_problema": cats, "ubicaciones": ubic,
            "generico": generico, "titulo_breve": TITULOS_BREVES.get(f"G_{gid}"),
        })
        for j in top:
            solucion_ids.add(int(j))
            aristas.append({"origen": f"S_{int(j)}", "destino": f"G_{gid}", "tipo": "SOLUCION_CERCANA",
                            "peso": round(float(sims[j]), 4)})

    for j in sorted(solucion_ids):
        s = sol.iloc[j]
        cats = [CAT_SOLUCION.get(c, c) for c in lista(s["categorias_solucion"])]
        cats_usadas.update(cats)
        url = texto(s["url"])
        nodos.append({
            "id": f"S_{j}", "tipo": "Solucion", "etiqueta": texto(s["solucion"]), "descripcion": "",
            "categoria": cats[0] if cats else "", "ubicacion": texto(s["ubicacion"]),
            "fuente": texto(s["fuente"]), "fecha": fecha_iso(s["fecha"]),
            "url_fuente": url if url.startswith("http") else "",
            "destacado": None, "puesto": None, "score": None,
            "alcance": texto(s["alcance"]), "categorias_solucion": cats,
            "ubicaciones": [texto(s["ubicacion"])] if texto(s["ubicacion"]) else [],
            "generico": False,
        })

    def fila_ranking(g):
        clave = f"G_{int(g['grupo'])}"
        assert clave in TITULOS_BREVES, f"falta el título breve de {clave} en titulos_breves_movilidad.json"
        return {
            "titulo_breve": TITULOS_BREVES[clave],
            "nodo_id": f"G_{int(g['grupo'])}", "titulo": traducir(g["problema_tipo"]), "notas": int(g["notas"]),
            "demanda": int(g["demanda"]), "oferta_propia": int(g["oferta_propia"]),
            "sim_solucion_max": round(float(g["sim_solucion_max"]), 4),
            "solucion_mas_proxima": g["soluciones_cercanas"][0],
        }

    vacios = grupos[grupos["vacio"]].sort_values("demanda", ascending=False)
    rankings = {
        "vacios": [fila_ranking(g) for _, g in vacios.iterrows()],
        "grupos_demanda": [fila_ranking(g) for _, g in grupos.sort_values("demanda", ascending=False).head(15).iterrows()],
    }

    n_vacios = len(vacios)
    n_grupos_todos = gpn["grupo"].nunique()
    n_relevantes_qwen = int(df["relevante_qwen"].sum())
    n_relevantes = len(rel)
    calidad = calidad_desde_gate()

    contrato = {
        "meta": {
            "version": "v2",
            "tema": "movilidad",
            "vigente": True,
            "fecha_analisis": FECHA_ANALISIS,
            "fecha_exportacion": pd.Timestamp.today().date().isoformat(),
            "totales": {
                "notas_filtradas": len(df), "notas_relevantes": n_relevantes,
                "problemas": len(prob), "soluciones": len(sol),
                "grupos_totales": int(n_grupos_todos), "grupos_mostrados": len(grupos),
                "vacios": n_vacios, "nodos": len(nodos), "aristas": len(aristas),
            },
            "calidad": calidad,
            "advertencias": [
                "Los vacíos son relativos a estas notas, no un mapa del mercado. Hay que leerlos a mano antes de usarlos como evidencia.",
            ],
            "recorrido": {
                "fuente": "docs/v2-movilidad/README.md y data/resultados/v2-movilidad/vacios/informe.md",
                "pasos": [
                    {"etapa": "Filtro", "cifra": len(df), "unidad": "notas",
                     "detalle": "Filtro determinístico de notas de problemáticas y soluciones de movilidad."},
                    {"etapa": "Qwen", "cifra": n_relevantes_qwen, "unidad": "notas relevantes",
                     "detalle": "Qwen2.5-7B en Kaggle, 2 × T4, sobre todas las notas filtradas."},
                    {"etapa": "Haiku", "cifra": n_relevantes, "unidad": "notas relevantes",
                     "detalle": "Haiku revisó las que Qwen marcó como relevantes. Solo puede bajarlas."},
                    {"etapa": "Problemas y soluciones", "cifra": len(prob), "unidad": "problemas",
                     "detalle": f"{fmt(len(prob))} problemas y {fmt(len(sol))} soluciones con texto."},
                    {"etapa": "Grupos", "cifra": len(grupos), "unidad": "grupos con 3 notas o más",
                     "detalle": f"Clustering de problemas con Qwen3-Embedding. {fmt(n_grupos_todos)} grupos en total."},
                    {"etapa": "Vacíos", "cifra": n_vacios, "unidad": "vacíos relativos",
                     "detalle": "Grupos con 3 notas de demanda o más y menos oferta propia que demanda."},
                ],
            },
            "textos": {
                "titulo": "Lo que los medios cuentan sobre movilidad",
                "titulo_acento": "",
                "bajada": "Notas periodísticas de Córdoba, Argentina y la región, clasificadas con un modelo de lenguaje, agrupadas por problema y unidas con las soluciones más parecidas.",
                "secciones": [
                    {
                        "titulo": "De problema a grupo",
                        "parrafos": [
                            f"Cada nota de problema se convierte en un vector con Qwen3-Embedding-0.6B. Se agrupan con clustering aglomerativo por coseno: se unen mientras la distancia media dentro del grupo sea menor a 0,35. Solo se muestran los grupos de 3 notas o más: son {fmt(len(grupos))} de {fmt(n_grupos_todos)}.",
                        ],
                    },
                    {
                        "titulo": "De grupo a solución",
                        "parrafos": [
                            "Para cada grupo se calcula el centro de sus vectores y se buscan las cinco soluciones más parecidas de todo el dataset. La línea verde muestra esa similitud. No prueba que la solución funcione.",
                        ],
                    },
                    {
                        "titulo": "Vacío relativo",
                        "parrafos": [
                            "Un grupo es vacío si tiene 3 notas de demanda o más y menos notas de oferta propia que de demanda. Es relativo a estas noticias: que una solución no aparezca no quiere decir que no exista.",
                        ],
                        "formulas": [
                            {"nombre": "Vacío relativo", "color": "problema",
                             "texto": f"Hay {fmt(n_vacios)} grupos así. Se ordenan por demanda; el halo marca los vacíos en el grafo."},
                        ],
                    },
                ],
                "rankings": [
                    {"clave": "vacios", "titulo": "Vacíos de movilidad", "color": "problema", "formato": "vacio"},
                    {"clave": "grupos_demanda", "titulo": "Grupos con más demanda", "color": "causa", "formato": "demanda"},
                ],
                "leyenda_destacado": "Vacío relativo (halo)",
                "pie": "pipeline-decision-data · Hack to the Future · Córdoba Tech Week 2026",
            },
        },
        "nodos": nodos,
        "aristas": aristas,
        "rankings": rankings,
    }
    contrato["meta"]["totales"]["categorias_con_datos"] = sorted(cats_usadas)
    ids_grupo = {n["id"] for n in nodos if n["tipo"] == "Grupo"}
    desconocidos = set(TITULOS_BREVES) - ids_grupo
    assert not desconocidos, f"títulos breves de grupos que no existen: {sorted(desconocidos)}"
    sin_usar = set(TRADUCCIONES) - traducidas
    assert not sin_usar, f"traducciones que no se aplicaron: {sorted(sin_usar)}"
    validar(contrato)
    return contrato


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    contrato = build()
    DIR_DATA.mkdir(parents=True, exist_ok=True)
    salida = DIR_DATA / ARCHIVO
    salida.write_text(json.dumps(contrato, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    actualizar_indice(contrato, ARCHIVO, DIR_DATA)
    m = contrato["meta"]["totales"]
    print(f"OK {salida}: {m['grupos_mostrados']} grupos, {m['vacios']} vacíos, "
          f"{len(contrato['nodos'])} nodos, {len(contrato['aristas'])} aristas")


if __name__ == "__main__":
    main()
