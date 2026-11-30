"""Segunda pasada de relevancia: Haiku revisa las notas que Qwen marcó como relevantes.

Qwen (v2) tiene recall alto y precisión baja (0,40 en el gate2). Haiku armó la referencia con
la misma guía, así que solo revisa las relevantes de Qwen y puede bajarlas, nunca subirlas.

    python etiquetado/segunda_pasada.py --selfcheck
    python etiquetado/segunda_pasada.py --armar  <clasificado.parquet> <carpeta> [--lote 125]
    python etiquetado/segunda_pasada.py --unir   <clasificado.parquet> <carpeta>

--armar escribe <carpeta>/lotes/lote-NNN.json (fuera de Git, se regeneran). Cada subagente lee un
lote y escribe <carpeta>/respuestas/lote-NNN.json con el prompt de prompt-segunda-pasada.md.
--unir escribe <clasificado>_revisado.parquet: relevante = Qwen y Haiku, con las columnas de Qwen
guardadas como relevante_qwen y motivo_qwen.
"""

import argparse
import json
import sys
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
FILTRADOS = [RAIZ / "data/v1-samo-movilidad/movilidad_filtrado.parquet",
             RAIZ / "data/v1-samo-movilidad/movilidad_soluciones_filtrado.parquet"]
MAX_BODY = 2000
RELEVANTE = "problema_o_solucion_concreta"
MOTIVOS = [RELEVANTE, "movilidad_de_pasada", "seguridad_vial", "politica_o_economia_sin_medida",
           "otro_track_ambiental", "otro_tema", "nota_de_color", "gestion_sin_problema_ni_solucion"]


def texto(v):
    return "" if v is None or (isinstance(v, float) and pd.isna(v)) else str(v)


def armar(clasificado, carpeta, lote):
    rel = pd.read_parquet(clasificado, columns=["id", "relevante"])
    ids = set(rel.loc[rel["relevante"] == True, "id"])  # noqa: E712
    notas = pd.concat([pd.read_parquet(r, columns=["id", "titulo", "bajada", "body"]) for r in FILTRADOS])
    notas = notas.drop_duplicates("id")
    notas = notas[notas["id"].isin(ids)].sort_values("id")
    lista = [{"id": f["id"], "titulo": texto(f["titulo"]), "bajada": texto(f["bajada"]),
              "body": texto(f["body"])[:MAX_BODY]} for f in notas.to_dict("records")]
    destino = Path(carpeta) / "lotes"
    destino.mkdir(parents=True, exist_ok=True)
    for n in range(0, len(lista), lote):
        ruta = destino / f"lote-{n // lote:03d}.json"
        ruta.write_text(json.dumps({"notas": lista[n:n + lote]}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(lista)} notas relevantes de {len(ids)} en {-(-len(lista) // lote)} lotes de hasta {lote} en {destino}")


def leer_respuestas(carpeta):
    """id -> motivo de Haiku. Valida cada archivo contra su lote."""
    motivos = {}
    for ruta in sorted((Path(carpeta) / "respuestas").glob("lote-*.json")):
        lote = json.loads((Path(carpeta) / "lotes" / ruta.name).read_text(encoding="utf-8"))
        esperados = {n["id"] for n in lote["notas"]}
        etiquetas = json.loads(ruta.read_text(encoding="utf-8"))["etiquetas"]
        vistos = {e["id"] for e in etiquetas}
        assert vistos == esperados, f"{ruta.name}: faltan {len(esperados - vistos)}, sobran {len(vistos - esperados)}"
        for e in etiquetas:
            assert e["motivo"] in MOTIVOS, f"{ruta.name}: motivo inválido {e['motivo']}"
            motivos[e["id"]] = e["motivo"]
    return motivos


def unir(clasificado, carpeta):
    df = pd.read_parquet(clasificado)
    motivos = leer_respuestas(carpeta)
    df["relevante_qwen"], df["motivo_qwen"] = df["relevante"], df["motivo"]
    df["motivo_haiku"] = df["id"].map(motivos)
    revisadas = df["motivo_haiku"].notna()
    df.loc[revisadas, "motivo"] = df.loc[revisadas, "motivo_haiku"]
    df.loc[revisadas, "relevante"] = df.loc[revisadas, "motivo_haiku"] == RELEVANTE
    pendientes = int(((df["relevante_qwen"] == True) & ~revisadas).sum())  # noqa: E712
    salida = Path(clasificado).with_name(Path(clasificado).stem + "_revisado.parquet")
    df.to_parquet(salida, index=False, compression="zstd")
    print(f"Revisadas {int(revisadas.sum())}, siguen relevantes {int(df.loc[revisadas, 'relevante'].sum())}, "
          f"sin revisar {pendientes}. Guardado en {salida}")
    return df


def selfcheck():
    import tempfile

    with tempfile.TemporaryDirectory() as d:
        d = Path(d)
        pd.DataFrame([{"id": "a", "relevante": True, "motivo": RELEVANTE},
                      {"id": "b", "relevante": True, "motivo": RELEVANTE},
                      {"id": "c", "relevante": False, "motivo": "otro_tema"}]).to_parquet(d / "x.parquet")
        (d / "lotes").mkdir()
        (d / "respuestas").mkdir()
        (d / "lotes/lote-000.json").write_text(json.dumps({"notas": [{"id": "a"}, {"id": "b"}]}), encoding="utf-8")
        (d / "respuestas/lote-000.json").write_text(json.dumps({"etiquetas": [
            {"id": "a", "motivo": RELEVANTE}, {"id": "b", "motivo": "seguridad_vial"}]}), encoding="utf-8")
        df = unir(d / "x.parquet", d).set_index("id")
        assert df.loc["a", "relevante"] and not df.loc["b", "relevante"] and df.loc["b", "relevante_qwen"]
        assert df.loc["b", "motivo"] == "seguridad_vial" and not df.loc["c", "relevante"]
        (d / "respuestas/lote-000.json").write_text(json.dumps({"etiquetas": [{"id": "a", "motivo": RELEVANTE}]}))
        try:
            leer_respuestas(d)
            raise SystemExit("debía fallar: falta una nota")
        except AssertionError:
            pass
    print("selfcheck ok")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--selfcheck", action="store_true")
    ap.add_argument("--armar", nargs=2, metavar=("CLASIFICADO", "CARPETA"))
    ap.add_argument("--unir", nargs=2, metavar=("CLASIFICADO", "CARPETA"))
    ap.add_argument("--lote", type=int, default=125)
    a = ap.parse_args()
    if a.selfcheck:
        selfcheck()
    elif a.armar:
        armar(*a.armar, a.lote)
    elif a.unir:
        unir(*a.unir)
