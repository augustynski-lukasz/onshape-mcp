# Wielosekcyjny loft: co przyjmie, a co nie

**Cel**: przewidzieć, czy łańcuch sekcji się zloftuje, zanim poświęci się na niego wywołania API.

**Kiedy używać**: za każdym razem, gdy sekcji jest więcej niż dwie albo gdy w łańcuchu mieszają
się różne kształty (piasta + profile).

## Zasady wynikające z pomiarów

1. **Dwie sekcje zawsze działają** — dowolna para: prostokąt→profil, prostokąt→prostokąt, profil→profil.
2. **Trzy i więcej z prostokątem (polilinią) na końcu łańcucha — nie działa.** Wywołanie zwraca
   sukces, a `measure` pokazuje `bodies: 0`.
3. **Prostokąt w środku łańcucha** (5 sekcji) działa; 7 sekcji z prostokątem już nie.
4. **Prostokąt jako polilinia ma ~50 trójek współliniowych** (profil 0–1), przez co loft dostaje
   pasy o zerowej krzywiźnie. Zamień go na superelipsę `|x/a|^n + |y/b|^n = 1` (n≈6) — 0 trójek
   współliniowych i łańcuch przechodzi.
5. **Duży skok między sąsiednimi sekcjami się tnie**: 26° na 350 mm nie przechodzi, 13° na 700 mm
   tak. Przy nasadzie licz zasięg w Z (patrz `flat-hub-curved-blades.md`) zamiast zwiększać skok.
6. **Każda sekcja musi być zamkniętym profilem o tej samej liczbie krawędzi** i tej samej
   orientacji: CCW, wierzchołek 0 w skrajnym punkcie +u, środek w (0,0). Bez tego powierzchnia
   skręca się o pół obwodu i przecina sama siebie („dół łączy się z górą").

## Kolejność wywołań

1. Płaszczyzny offsetowe dla każdej stacji (`onshape_offset_plane`, ujemny offset wymaga
   `oppositeDirection`).
2. Po jednym `onshape_create_sketch` na stację.
3. `onshape_loft` z listą `sections`.
4. `onshape_measure` — **zawsze** sprawdź `bodies`, bo loft potrafi „udeżyć" bez błędu.

## Pułapki

- `bodies: 0` to jedyny sygnał niepowodzenia; narzędzie nie zwraca błędu.
- Pojedyncza sekcja z inną liczbą krawędzi psuje cały łańcuch — nawet jeśli sama wygląda dobrze.
- Sekcja leżąca **dokładnie** na powierzchni innej bryły nie scali się unią (styk po krzywej).

## Sprawdzone

- 5 sekcji: profil / profil / superelipsa / profil / profil, skok ≤13° → **1 bryła** (śmigło A).
- 7 sekcji z prostokątem → **0 brył**; 5 sekcji z prostokątem w środku → 1 bryła.
- Sekcje z 12 łuków (jednakowa liczba krawędzi) → łańcuch 5 sekcji + pattern → 1 bryła, 15,18 l.
