# Piasta z płaskimi czołami i łopatami z krzywych

**Cel**: jedna bryła, w której piasta ma **płaskie** powierzchnie montażowe (pod otwór i kołnierz
śrub), a łopaty są zbudowane z krzywych i wchodzą w piastę bez progu.

**Kiedy używać**: elementy wirujące z kołnierzem montażowym (śmigła, wirniki, tarcze).
Nie używać, gdy piasta ma być częścią rzeźbionego loftu — wtedy jej czoła są wypukłe z natury.

## Kolejność wywołań

1. `onshape_sketch_circle` na `Top`, promień piasty → `onshape_extrude` symetrycznie na grubość.
   Wyciągnięty walec ma czoła **płaskie z definicji** — nic ich potem nie wyrównuje.
2. Sekcje łopat na płaszczyznach offsetowanych od `Right`, **nasada wewnątrz walca**
   (x nasady < promień piasty), inaczej unia nie scali brył.
3. `onshape_loft` sekcji → osobna bryła łopaty.
4. `onshape_circular_pattern` (`type: PART`) wokół osi Z — obrót, nie lustro.
5. `onshape_boolean_union`, potem `onshape_fillet` na krawędzi przecięcia (R ~ 4 % grubości piasty).
6. Otwór i kołnierz śrub dopiero teraz — leżą już na płaskiej powierzchni.

## Parametry, które mają znaczenie

| Parametr | Zasada |
| --- | --- |
| promień piasty | ≥ 1,3 × największa cięciwa nasady, żeby nasada zmieściła się w walcu |
| grubość piasty | ≥ 2 × zasięg nasady w osi Z (wzór niżej) |
| x nasady | ~0,5 × promień piasty (w środku walca, nie na jego powierzchni) |

**Zasięg nasady w osi Z**: sekcja o cięciwie `c`, grubości `t`, skręcona o `θ` sięga

```
z = sqrt((c/2 · sin θ)² + (t · cos θ)²)
```

Jeśli `z` przekroczy połowę grubości piasty, łopata **wystaje ponad powierzchnię montażową**.
Zmierzone: `c = 220`, `θ = 26°` → 52 mm przy piascie 50 mm (2 mm ponad), a wybrzuszenie loftu
dobiło do 53,4 mm. `c = 210`, `θ = 16°` → dokładnie 50,0 mm.

## Pułapki

- **Nie przycinaj czół po fakcie.** Prostokąt wycięcia w obszarze piasty przecina nasady łopat
  i **dzieli model na trzy bryły** (zmierzone), a płaszczyzna z ujemnym offsetem tnie tylko
  w jedną stronę.
- Unia nie scali brył, jeśli nasada leży **dokładnie** na powierzchni walca — styka się wtedy
  po krzywej. Nasada musi być wewnątrz.
- Fillet na `feature=union` bywa przyjęty (`isError: None`), ale nie obejmuje krawędzi
  przecięcia — sprawdź render, a jeśli krawędź została ostra, podaj krawędzie jawnie z `get_edges`.

## Sprawdzone

- `~/bin/build_prop31.py` (Bézier z camberem): **1 bryła**, bbox **2000 × 260 × 100,0000 mm**,
  12,406 l, STL 475 kB.
- `~/bin/build_prop29.py` (stożkowe): 1 bryła, ten sam bbox, 12,254 l, STL 446 kB.
- `~/bin/build_prop28.py` (łuki eliptyczne): 1 bryła, 13,870 l.
