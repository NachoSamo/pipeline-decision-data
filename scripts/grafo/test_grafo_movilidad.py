"""Comprueba el grafo v2 de movilidad sobre los datos reales. Corre con pytest o directo con python."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grafo_movilidad import build  # noqa: E402


def test_grafo_v2_cumple_contrato_y_cifras_del_informe():
    c = build()  # ya valida el contrato con validar()
    grupos = [n for n in c["nodos"] if n["tipo"] == "Grupo"]
    vacios = [n for n in grupos if n["destacado"] == "vacio"]
    assert len(grupos) == 151, "151 grupos con 3 notas o más (informe de vacíos)"
    assert len(vacios) == 21, "21 vacíos (informe de vacíos)"
    assert len(c["aristas"]) == 151 * 5, "cada grupo tiene sus 5 soluciones cercanas"
    assert all(0 <= a["peso"] <= 1 for a in c["aristas"]), "la similitud es coseno"
    assert all(a["tipo"] == "SOLUCION_CERCANA" for a in c["aristas"])
    assert {n["id"] for n in c["nodos"] if n["tipo"] == "Solucion"} == {a["origen"] for a in c["aristas"]}
    assert c["meta"]["vigente"] is True and c["meta"]["version"] == "v2"
    assert c["meta"]["calidad"]["recall"] == 0.67 and c["meta"]["calidad"]["precision"] == 0.89
    assert len(c["rankings"]["vacios"]) == 21


if __name__ == "__main__":
    test_grafo_v2_cumple_contrato_y_cifras_del_informe()
    print("OK")
