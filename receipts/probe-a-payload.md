# Sprawdzenie nieznanego payloadu bez przebudowy forka

**Cel**: ustalić, jak Onshape koduje daną encję/cechę, mając do dyspozycji tylko API i limit
odczytów — bez zgadywania numerów `btType` i nazw pól.

**Kiedy używać**: gdy trzeba dodać nowy typ encji szkicu albo nową cechę i nie wiadomo, jak
wygląda poprawny JSON.

## Kolejność działań

1. **Najpierw dokument referencyjny Onshape** — publiczny dokument ze szkicami wzorcowymi,
   zawiera linie, okręgi, łuki, elipsy, **splajny**, punkty, sloty:
   `did 31a1864ce146242e0041ada7`, wersja `98e9ea3fc5ac9c64559488b9`,
   element `e138994dacce6d9757e6fc2b`.
   Odczyt: `/api/documents/d/{did}/v/{vid}/elements`, potem
   `/api/partstudios/d/{did}/v/{vid}/e/{eid}/features`.
   Uwaga na `{wvm}`: dla wersji to `v`, nie `w` (na `w` odpowiada 404 „Workspace not found").
2. **Bez parametrów `noSketchGeometry=true`** — z tym parametrem `entities` wracają **puste**.
   Pełny odczyt zwraca ~290 kB i zawiera wszystko.
3. **Enkodowanie w odpowiedzi bywa „wewnętrzne"**: `{type, typeName, message}`, a nie `btType`.
   Czytaj pola z `feature.message.entities[i].message.geometry.message`.
4. Dopiero potem `onshape_create_sketch` z nowym typem i test: `extrude` → `measure.bodies`.

## Pułapki

- Encja może być **przyjęta** (`isError: None`) i nadal nie tworzyć regionu — sprawdzaj
  `bodies`, nie brak błędu.
- `onshape_get_sketch_info` mówi więcej niż `features`: `sketchSolveStatus` (`UNDERDEFINED` =
  dobrze, `OVERDEFINED` = solver odrzuca nadmiarowe wiązania, brak regionu).
- `onshape_request` wymaga ścieżki zaczynającej się od `/api/`; ręcznie sklejony JSON do
  `POST /features` zwraca z `curl` gołe `400 Request could not be processed`, bez wskazania pola.
- Parametry encji (`splinePointCount`, `.N.hasInternalHandle`) są w `parameters` encji, nie
  w `geometry`.

## Sprawdzone

- Odczyt dokumentu referencyjnego: 8 szkiców, w tym „5 - Splines and Ellipses" — z niego wzięte
  pełne kodowanie splajnu interpolowanego (i stwierdzenie, że u nas nie domyka profilu).
- Odczyt własnego szkicu po zapisie („readback") pokazuje, które pola serwer uzupełnia sam
  (`nodeId`, `namespace`, `hasUserCode`) — tych nie trzeba wysyłać.
