# Recipe candidates (not yet recipes)

A backlog of techniques found in Onshape's own material and in the community FeatureScript
collection. Nothing here is verified by a measured run, so it does **not** belong in `receipts/`
until it is. Each entry says what it unlocks and what the server would need.

Source collections:

- community list with document links: <https://github.com/dcowden/featurescript>
- FRC-oriented, maintained: <https://frcdesign.org/resources/featurescripts/>
- Onshape help: `cad.onshape.com/help/Content/PartStudio/*.htm`
- Onshape blog / tech tips: `onshape.com/en/resource-center/tech-tips/…`

## A. Generative geometry (the biggest lever for complex parts)

| Technique | What it does | Why it matters here | Needs |
| --- | --- | --- | --- |
| **Variable Section Sweep** ([doc](https://cad.onshape.com/documents/2d81c59d7fc5df36ecbaecf3)) | sweeps a profile whose section changes along the path, driven by variables | the propeller blade without a chain of lofted sections: chord, twist and camber as functions of span | install custom feature; then `add_feature` with its namespace |
| **Parametric Curve** ([doc](https://cad.onshape.com/documents/578ff8b3e4b0e65410fcfda3)) | a 3D curve from an explicit equation | any analytic guide curve (helix of variable pitch, spiral) without modelling it by hand | same |
| **Parametric Surface** ([doc](https://cad.onshape.com/documents/57a62df8e4b03de4c9fcf154)) | a surface from an equation | ruled/analytic surfaces that lofts cannot hit exactly | same |
| **3D Spline / 3D Points / Fit Spline** | spline through imported points and vertices | airfoil coordinate tables, measured data, scanned points | same |
| **3D Spiral / Contour Spiral** ([doc](https://cad.onshape.com/documents/59007ff281e43510ea3797a2)) | spiral along a curve with a chosen section | springs, augers, volutes | same |

## B. Airfoils (directly relevant to the propeller)

| Technique | What it does | Notes |
| --- | --- | --- |
| **NACA Airfoil** ([doc](https://cad.onshape.com/documents/972dc31f395640d97dd6edca)) / **Airfoil** ([doc](https://cad.onshape.com/documents/4bf18c75321ea2c8c2ea770d)) | draws a foil on a chord line, so every station has the same vertex count | the forum propeller (doc `56f7e260…`) is built exactly this way: 12 `WingProfile` features + 2 lofts |
| **HAVF profiles** ([forum](https://forum.onshape.com/discussion/24730/new-custom-feature-havf-profiles-standard-airfoil-profiles)) | low-entropy vector foil format, consistent draw order | intended for optimisation loops |

## C. Mechanical components

Spur Gear, Planetary Gears, Wave Spring, Thread Creator, O-Ring Generator, ANSI Washers, Socket Head
Cap Screw, Beams/8020 profiles, Convex Polyhedron, Torus/Dome/Sphere, Hex Infill, Lighten — all in the
community list above. Each is a parameterised generator; calling one from the API is the same
`add_feature` + namespace pattern as the airfoil.

## D. Surfacing helpers

| Feature | Use |
| --- | --- |
| **Sculpt Face**, **Flex FS** | push a surface into shape without rebuilding the loft |
| **Radiate Surface**, **Surface Pattern** | patterns that follow curvature |
| **Tangent Plane**, **Multi-Plane** | construction planes at a point/tangency — the missing piece when sweeping along a 3D path |
| **Extend Surface**, **Offset Faces**, **Round Emboss** | closing a surface body into a solid |
| **Curved Text** | text wrapped on a cylinder — pairs with the new `onshape_wrap` |

## E. Sheet metal and fabrication

Break-off tabs, finger/dovetail/lap/rabbet joints, dogbone and overcut, kerf compensation, T-slot
joint. Relevant if a model has to be laser-cut or folded; Onshape's native `sheetMetal*` features are
already in `specs/` if the API is enough.

## F. Patterns

Fill Pattern, Curve Pattern Normal, Point Pattern, Parameter Pattern, Linear Pattern with Seed
Location. The native `linearPattern`/`circularPattern` cover the simple cases; these cover patterns
driven by a table or by another feature's instances.

## G. Model organisation (no new features, big effect on complex models)

- **Variable Studio** — variables in their own document, linked into Part Studios; formulas can
  reference each other (`Chord = #chord_ratio * #length`). This is how a propeller family becomes one
  model with configurations instead of ten files.
- **Configurations driven by variables** — one Part Studio, a table of variants.
- **Multi-part Part Studio vs assembly** — every body in a Part Studio is already a first-class part
  with its own metadata, so a housing plus its lid plus its screws can live in one studio until an
  assembly is genuinely needed.

## H. Analysis and inspection

Calculate Bounds, Measure Distance, Measure Value, Ray Tracer, Tracer FS — useful for automated
checks (bounding box, thickness, intersections) beyond `onshape_measure`.

## How any of these gets adopted

1. Install the custom feature into the document (Feature Studio, or the document link's "add to my
   Onshape"), which gives it a namespace.
2. Read its parameters with `onshape_describe_feature` once it appears in the feature list.
3. Call it with `onshape_add_feature`, passing `featureType` + `namespace` + parameters.
4. Verify with a measurement — never with the returned status alone.
