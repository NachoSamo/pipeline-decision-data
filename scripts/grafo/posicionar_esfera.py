"""Posiciones en esfera con separación espectral para la web del grafo.

Para cada componente conexa del grafo calcula las coordenadas espectrales (eigenvectores 2 a 4 del
Laplaciano normalizado, con la convención de paseo aleatorio D^-1/2 · v) y las proyecta a una esfera.
- Las direcciones se asignan a N puntos repartidos parejo (Fibonacci), así la esfera de radio RADIO queda llena.
- Los componentes chicos se centran en direcciones propias antes de la asignación.
Guarda `pos: [x, y, z]` en cada nodo. La web usa esas posiciones como fijas (no corre física).

    python scripts/grafo/posicionar_esfera.py              # todos los JSON de deploy/public/data/
    python scripts/grafo/posicionar_esfera.py --selfcheck
"""

import json
import sys
from pathlib import Path

import numpy as np
from scipy.optimize import linear_sum_assignment

RAIZ = Path(__file__).resolve().parents[2]
DIR_DATA = RAIZ / "deploy" / "public" / "data"
RADIO = 100.0
RADIO_SATELITE_LOCAL = 0.15  # dispersión de un componente chico alrededor de su dirección


def componentes(ids, aristas):
    """Componentes conexas como listas de índices, de la más grande a la más chica, y la lista de vecinos."""
    idx = {n: i for i, n in enumerate(ids)}
    vecinos = [[] for _ in ids]
    for a in aristas:
        i, j = idx[a["origen"]], idx[a["destino"]]
        vecinos[i].append(j)
        vecinos[j].append(i)
    visto = [False] * len(ids)
    comps = []
    for s in range(len(ids)):
        if visto[s]:
            continue
        visto[s] = True
        pila, comp = [s], []
        while pila:
            x = pila.pop()
            comp.append(x)
            for y in vecinos[x]:
                if not visto[y]:
                    visto[y] = True
                    pila.append(y)
        comps.append(sorted(comp))
    comps.sort(key=len, reverse=True)
    return comps, vecinos


def espectral(comp, vecinos, dim=3):
    """Coordenadas de la componente, una fila por nodo. Con menos de dim + 2 nodos, un anillo."""
    n = len(comp)
    if n < dim + 2:
        angulos = np.linspace(0, 2 * np.pi, n, endpoint=False)
        return np.column_stack([np.cos(angulos), np.sin(angulos), np.zeros(n)])
    loc = {v: k for k, v in enumerate(comp)}
    A = np.zeros((n, n))
    for v in comp:
        for w in vecinos[v]:
            A[loc[v], loc[w]] = 1.0
    d = A.sum(axis=1)
    dinv = 1.0 / np.sqrt(d)
    L = np.eye(n) - dinv[:, None] * A * dinv[None, :]
    _, vec = np.linalg.eigh(L)
    coords = vec[:, 1:1 + dim] * dinv[:, None]  # vec[:, 0] es el trivial
    for k in range(dim):  # signo determinista: el valor de mayor módulo queda positivo
        if coords[np.argmax(np.abs(coords[:, k])), k] < 0:
            coords[:, k] *= -1
    # Los tres ejes tienen dispersión distinta y, normalizados a la esfera, se aplastan en una franja.
    # Se igualan (solo cambia la escala de cada eje, no el orden de los nodos dentro de cada eje).
    coords = coords / coords.std(axis=0)
    return coords


def direcciones(coords):
    norma = np.linalg.norm(coords, axis=1)
    norma[norma < 1e-12] = 1.0
    return coords / norma[:, None]


def fibonacci(m):
    """m puntos repartidos sobre la esfera unidad."""
    if m == 0:
        return np.zeros((0, 3))
    k = np.arange(m)
    y = 1 - 2 * (k + 0.5) / m
    r = np.sqrt(1 - y * y)
    t = k * np.pi * (3 - np.sqrt(5))
    return np.column_stack([np.cos(t) * r, y, np.sin(t) * r])


def posicionar(contrato):
    """Agrega `pos` a cada nodo del contrato (en sitio) y lo devuelve.

    1. Dirección espectral de cada nodo, por componente. Los componentes chicos se centran en direcciones
       propias, para no mezclarse con el principal.
    2. Asignación óptima de esas direcciones a N puntos de Fibonacci (repartidos parejo): la esfera queda
       llena y los vecinos espectrales quedan cerca.
    """
    nodos = contrato["nodos"]
    ids = [n["id"] for n in nodos]
    comps, vecinos = componentes(ids, contrato["aristas"])
    dirs = np.zeros((len(ids), 3))
    principal, satelites = comps[0], comps[1:]
    dirs[principal] = direcciones(espectral(principal, vecinos))
    for centro, comp in zip(fibonacci(len(satelites)), satelites):
        dirs[comp] = direcciones(centro + direcciones(espectral(comp, vecinos)) * RADIO_SATELITE_LOCAL)
    puntos = fibonacci(len(ids))
    filas, columnas = linear_sum_assignment(-(dirs @ puntos.T))  # máxima similitud coseno total
    pos = np.zeros_like(dirs)
    pos[filas] = puntos[columnas] * RADIO
    for nodo, p in zip(nodos, pos):
        nodo["pos"] = [round(float(x), 2) for x in p]
    return contrato


def selfcheck():
    # Una estrella de 8 nodos y un par aparte: todos quedan sobre la esfera, en puntos distintos.
    nodos = [{"id": f"n{i}"} for i in range(8)] + [{"id": "s1"}, {"id": "s2"}]
    aristas = [{"origen": "n0", "destino": f"n{i}"} for i in range(1, 8)] + [
        {"origen": "n1", "destino": "n2"}, {"origen": "n3", "destino": "n4"},
        {"origen": "s1", "destino": "s2"}]
    c = posicionar({"nodos": nodos, "aristas": aristas})
    P = np.array([n["pos"] for n in c["nodos"]])
    assert np.allclose(np.linalg.norm(P, axis=1), RADIO, atol=0.05), "todos sobre la esfera"
    assert len({tuple(p) for p in P.tolist()}) == len(P), "cada nodo en un punto distinto"
    print("selfcheck ok")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    for archivo in sorted(DIR_DATA.glob("*.json")):
        if archivo.name == "index.json":
            continue
        contrato = json.loads(archivo.read_text(encoding="utf-8"))
        comps, _ = componentes([n["id"] for n in contrato["nodos"]], contrato["aristas"])
        posicionar(contrato)
        archivo.write_text(json.dumps(contrato, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        tamanos = [len(c) for c in comps[:5]]
        print(f"OK {archivo.name}: {len(contrato['nodos'])} nodos, {len(comps)} componentes (mayores: {tamanos})")


if __name__ == "__main__":
    if "--selfcheck" in sys.argv:
        selfcheck()
    else:
        main()
