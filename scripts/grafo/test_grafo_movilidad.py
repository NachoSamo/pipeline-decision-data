"""Comprueba el grafo v2 de movilidad sobre los datos reales. Corre con pytest o directo con python."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grafo_movilidad import TRADUCCIONES, build  # noqa: E402
from posicionar_esfera import RADIO, posicionar  # noqa: E402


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


def test_categorias_separadas_por_tipo():
    c = build()
    for n in c["nodos"]:
        assert "categorias" not in n, "las categorías ya no van en un campo común"
        if n["tipo"] == "Grupo":
            assert "categorias_problema" in n and "categorias_solucion" not in n
        if n["tipo"] == "Solucion":
            assert "categorias_solucion" in n and "categorias_problema" not in n


def test_titulos_portugueses_traducidos_y_sin_intro():
    c = build()
    etiquetas = {n["id"]: n["etiqueta"] for n in c["nodos"]}
    for original, traduccion in TRADUCCIONES.items():
        assert traduccion in etiquetas.values(), "la traducción tiene que salir en el nodo"
        assert original not in etiquetas.values(), "el original no puede quedar en la web"
    assert "intro" not in c["meta"]["textos"]
    assert c["meta"]["textos"]["bajada"].startswith("Notas periodísticas de Córdoba, Argentina y la región")


def test_esfera_llena_y_pareja():
    c = posicionar(build())
    P = np.array([n["pos"] for n in c["nodos"]])
    assert np.allclose(np.linalg.norm(P, axis=1), RADIO, atol=0.05), "todos los nodos sobre la esfera de radio R"
    octantes = np.bincount((P > 0).astype(int) @ [4, 2, 1], minlength=8)
    assert octantes.min() >= 0.05 * len(P), f"la esfera no queda llena: {octantes.tolist()}"


def test_titulos_breves_y_una_advertencia():
    c = build()
    for clave in ("vacios", "grupos_demanda"):
        for fila in c["rankings"][clave]:
            assert 3 <= len(fila["titulo_breve"].split()) <= 7, fila["titulo_breve"]
    assert c["meta"]["advertencias"] == [
        "Los vacíos son relativos a estas notas, no un mapa del mercado. Hay que leerlos a mano antes de usarlos como evidencia."]
    assert c["meta"]["textos"]["titulo"] == "Lo que los medios cuentan sobre movilidad"
    assert c["meta"]["textos"]["titulo_acento"] == ""


if __name__ == "__main__":
    test_grafo_v2_cumple_contrato_y_cifras_del_informe()
    test_categorias_separadas_por_tipo()
    test_titulos_portugueses_traducidos_y_sin_intro()
    test_esfera_llena_y_pareja()
    test_titulos_breves_y_una_advertencia()
    print("OK")
