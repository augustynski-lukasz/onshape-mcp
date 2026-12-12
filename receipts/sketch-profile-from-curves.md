# Profil szkicu z kilku krzywych

**Cel**: zamknięty profil zbudowany z krzywych (łuki, elipsy, stożkowe, Béziery), który daje się
wyextrudować i użyć jako sekcja loftu — bez polilinii i bez faset.

**Kiedy używać**: zawsze, gdy profil ma być gładki (krawędź natarcia, spływ, obły obrys).
Polilinia tylko wtedy, gdy kształt naprawdę jest wielokątem.

## Kolejność wywołań

1. `onshape_offset_plane` (gdy sekcja ma leżeć poza płaszczyzną domyślną).
2. `onshape_create_sketch` z `plane` / `plane_feature` i listą `entities`.
3. `entities` — jedna krzywa na segment obrywu; wszystkie muszą mieć **tę samą liczbę krawędzi**,
   jeśli profil ma iść do loftu.
4. `constraints` — `coincident` między końcami kolejnych krzywych (`e0.end` ↔ `e1.start`).
5. `onshape_extrude` (test) albo `onshape_loft`.

## Encje i ich geometria

| `type` | Pola | Uwagi |
| --- | --- | --- |
| `arc` | `center`, `radius`, `start_angle`, `end_angle` | kąty w stopniach, CCW od +X |
| `ellipse` | `center`, `radius` (wielka półoś), `minor_radius`, `rotation`, opcjonalnie `start_angle`/`end_angle` | z kątami staje się łukiem elipsy |
| `conic` | `points: [start, apex, end]`, `rho` | `rho 0.5` sięga **połowy** odsunięcia wierzchołka |
| `bezier` | `points` (4 punkty kontrolne) | stopień 3, węzły `0,0,0,0,1,1,1,1`; szczyt = **¾** odsunięcia punktu kontrolnego |
| `bspline` | `points`, opcjonalnie `degree`, `knots` | węzły generowane, jeśli nie podane |
| `line` | `start`, `end` | tylko gdy krawędź ma być prosta |

## Pułapki

- **Wspólne współrzędne to nie wspólny punkt.** Dwie krzywe o identycznych końcach pozostają
  osobnymi punktami — bez `coincident` szkic nie ma zamkniętego regionu i `extrude` da 0 brył.
- **Różna liczba krawędzi między sekcjami** wywala loft (`bodies: 0` bez komunikatu). Trzymaj
  stałą liczbę krzywych na sekcję — także w sekcji piasty, jeśli jest częścią łańcucha.
- **Polilinia prostokąta w łańcuchu loftu** niesie ~50 trójek współliniowych i zabija dopasowanie;
  użyj superelipsy (`|x/a|^n + |y/b|^n = 1`, n≈6) albo krzywych.
- Splajn **interpolowany** (`type: "spline"`) nie domyka profilu — szkic wychodzi OVERDEFINED.
  Używaj `bezier`, `bspline`, `conic` lub łuków.

## Sprawdzone

- Sama elipsa: `create_sketch` → `extrude` 40 mm → **1 bryła**, 188 505 mm³ (π·60·25·40).
- Łańcuch dwóch łuków eliptycznych + `coincident`: **1 bryła**, ta sama objętość.
- Dwie krzywe Béziera (po 4 punkty) + `coincident`: **1 bryła**, grubości 20/12 mm dokładnie jak zadane.
- Dwie stożkowe `rho 0.5` + `coincident`: **1 bryła**, 68 267 mm³.
