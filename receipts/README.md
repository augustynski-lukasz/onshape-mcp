# Receipts — jak coś zrobić

Krótkie, sprawdzone przepisy na konkretne operacje w Onshape przez to MCP. Każdy plik odpowiada
na jedno pytanie „jak zrobić X", a nie „jak działa X" — opis teorii zostaje w
`references/` skilla Hermesa.

## Zasady

- **Nazwa pliku**: `kebab-case.md`, czasownik lub rzeczownik-akcja (`flat-hub-curved-blades.md`),
  bez numeracji i dat.
- **Jedna recepta = jedna operacja.** Jeśli trzeba dwie, to są dwa pliki i linkują do siebie.
- **Każda recepta ma sekcję „Sprawdzone"** z liczbami z realnego przebiegu (bryły, bbox, objętość).
  Recepta bez takiego wyniku jest hipotezą i nie ma prawa tu trafić.
- **Język**: opis po polsku, identyfikatory, parametry i komendy po angielsku.
- **Nie kopiuj całych skryptów.** Recepta podaje parametry, kolejność wywołań i pułapki; pełny
  skrypt budujący leży w `~/bin/` i jest wskazany w nagłówku.
- Gdy recepta się starzeje, popraw ją zamiast dopisywać „update" na końcu.

## Spis

| Plik | Co rozwiązuje |
| --- | --- |
| `sketch-profile-from-curves.md` | profil z kilku krzywych, który da się wyextrudować i zloftować |
| `flat-hub-curved-blades.md` | piasta z płaskimi czołami przy łopatach z krzywych, jedna bryła |
| `loft-multi-section.md` | wielosekcyjny loft: co przyjmie, a co wywala się bez komunikatu |
| `two-blades-by-pattern.md` | druga łopata patternem wokół osi zamiast lustra i drugiego loftu |
| `diagnose-429.md` | 429 na `/features` — rozpoznanie i co dalej |
| `probe-a-payload.md` | sprawdzenie nieznanego kształtu payloadu bez przebudowy forka |

## Szablon

`_TEMPLATE.md` w tym katalogu.
