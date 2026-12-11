/** Pins the boundary length unit to inches for test files whose assertions come
 *  from upstream and describe inch behaviour.
 *
 *  Import this FIRST — before anything under src/ — so module-scope code (tool
 *  schemas, the server instructions) sees the same unit as the assertions.
 *  Millimetre behaviour has its own suite in test/units.test.ts. */
process.env.ONSHAPE_LENGTH_UNIT = "in";
