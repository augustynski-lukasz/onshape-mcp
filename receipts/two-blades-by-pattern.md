# Druga łopata patternem, nie lustrem

**Cel**: symetryczny element (śmigło, wirnik) bez drugiego loftu, bez drugiego zestawu sekcji
i bez odwróconej ręki skręcenia.

**Kiedy używać**: zawsze, gdy bryła ma wystąpić N razy wokół osi. Lustro tylko wtedy, gdy
element ma być odbiciem, a nie obrotem (np. korpus o symetrii lewo-prawo).

## Kolejność wywołań

1. Zbuduj **jedną** połówkę: piasta + jedna łopata (loft na płaszczyznach +x).
2. `onshape_create_sketch` na `Right` z **linią konstrukcyjną** wzdłuż osi Z
   (`start [0,-200]`, `end [0,200]`, `construction: true`).
3. `onshape_circular_pattern`:
   - `type: PART`
   - `entities: query = qCreatedBy(makeId("<id loftu>"), EntityType.BODY);`
   - `axis: query = qCreatedBy(makeId("<id szkicu osi>"), EntityType.EDGE);`
   - `count: 2`, `angle: 360`, `equal_spacing: true`
4. `onshape_boolean_union` — połówki scalają się w jedną bryłę.

## Pułapki

- **Lustro (`mirror`) daje odwrotną rękę skręcenia** — druga łopata była by „lewoskrętna".
  Obrót zachowuje rękę.
- `mirror` na bryle przechodzącej przez płaszczyznę odbicia zwraca **ERROR**.
- Pattern działa na **bryłach** (`type: PART`), nie na cechach — jeśli łopata jest osobną bryłą,
  wzór ją powieli, a unia scali.
- Oś musi być krawędzią (linia konstrukcyjna w szkicu), nie „osią Z" jako taką.

## Sprawdzone

- Śmigło J: loft + pattern 2× + unia → **1 bryła**, bbox 2000 × 260 × 100,0000 mm, 12,406 l.
- Śmigło A: połówka 1000 × 260 × 100 → po patternie 2 bryły 2000 × 260 × 100 → po unii 1 bryła.
