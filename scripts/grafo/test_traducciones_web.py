"""Chequea que las traducciones al inglés de la web (deploy/public/data/en/) sigan en sincronía con los JSON en español.

La web superpone el archivo en inglés sobre el original cruzando los arrays por índice. Si alguien regenera un
dataset y cambia la cantidad de secciones, rankings o pasos, la traducción quedaría desalineada: este test falla.

Uso: python scripts/grafo/test_traducciones_web.py
"""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "deploy" / "public" / "data"
FIJOS = {"clave", "color", "formato"}  # se copian tal cual, no se traducen


def misma_forma(es, en, ruta="meta"):
    """La traducción solo puede tener claves que existan en el original, con la misma forma."""
    if isinstance(en, dict):
        assert isinstance(es, dict), f"{ruta}: en español no es un objeto"
        for k, v in en.items():
            assert k in es, f"{ruta}.{k}: no existe en el original"
            if k in FIJOS:
                assert v == es[k], f"{ruta}.{k}: cambió ({es[k]!r} → {v!r})"
            misma_forma(es[k], v, f"{ruta}.{k}")
    elif isinstance(en, list):
        assert isinstance(es, list) and len(es) == len(en), f"{ruta}: largo {len(en)} y el original tiene {len(es) if isinstance(es, list) else '-'}"
        for i, (a, b) in enumerate(zip(es, en)):
            misma_forma(a, b, f"{ruta}[{i}]")
    else:
        assert type(es) is type(en), f"{ruta}: tipo {type(en).__name__} y el original es {type(es).__name__}"


def chequear(entrada):
    es = json.loads((DATA / entrada["archivo"]).read_text(encoding="utf-8"))
    en = json.loads((DATA / "en" / entrada["archivo"]).read_text(encoding="utf-8"))
    misma_forma(es["meta"], en.get("meta", {}))
    for lista in ("secciones", "rankings"):
        assert len(en["meta"]["textos"][lista]) == len(es["meta"]["textos"][lista]), f"{entrada['id']}: faltan {lista} traducidas"
    assert len(en["meta"]["advertencias"]) == len(es["meta"]["advertencias"]), f"{entrada['id']}: faltan advertencias"
    ids = {n["id"] for n in es["nodos"]}
    faltan = set(en.get("titulos_breves", {})) - ids
    assert not faltan, f"{entrada['id']}: títulos de nodos que no existen: {sorted(faltan)}"
    categorias = {c for n in es["nodos"] for c in (n.get("categorias_problema") or []) + (n.get("categorias_solucion") or [])}
    sobran = set(en.get("categorias", {})) - categorias
    assert not sobran, f"{entrada['id']}: categorías que no existen: {sorted(sobran)}"
    sin_traducir = categorias - set(en.get("categorias", {}))
    assert not sin_traducir, f"{entrada['id']}: categorías sin traducir: {sorted(sin_traducir)}"


if __name__ == "__main__":
    for entrada in json.loads((DATA / "index.json").read_text(encoding="utf-8")):
        chequear(entrada)
        print(f"ok {entrada['id']}")
