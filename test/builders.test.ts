import "./support/inch-mode.js";

import assert from "node:assert/strict";
import { test } from "node:test";

import { toMeters } from "../src/builders/params.js";
import { buildExtrude, buildFillet, buildBoolean, buildOffsetPlane, buildSweep, buildHelix, buildSplit, buildWrap, buildFill, buildBoundarySurface, buildConstructionPlane, buildDeleteBodies, buildIntersectionCurve, buildDraft, buildThicken } from "../src/builders/features.js";
import {
  buildCircleSketch,
  buildRectangleSketch,
  circumcircleOf,
  buildSketchFromEntities,
  buildToolRectangleSketch,
  buildSlotSketch,
  buildPolygonSketch,
  buildChamferRectangleSketch,
} from "../src/builders/sketch.js";
import { buildLoft } from "../src/builders/features.js";
import { buildFeatureFromSpec } from "../src/builders/spec-feature.js";
import {
  buildAssemblyMate,
  buildMateRelation,
  mateReadyForRelations,
  mateValueFromUser,
  mateValueToUser,
  relationDofs,
} from "../src/builders/assembly.js";
import { buildAssignVariable, inferVariableType } from "../src/builders/variables.js";
import { parsePoint2, planeId, resolveEntityQuery } from "../src/builders/params.js";

function parametersOf(feature: Record<string, any>): Array<Record<string, any>> {
  return feature.feature.parameters as Array<Record<string, any>>;
}

function parameter(feature: Record<string, any>, parameterId: string): Record<string, any> {
  const found = parametersOf(feature).find((param) => param.parameterId === parameterId);
  assert.ok(found, `missing parameter ${parameterId}`);
  return found;
}

test("a closed spline is one periodic curve with coordinates in metres", () => {
  const feature = buildSketchFromEntities({
    name: "profile",
    plane: "Right",
    entities: [
      {
        type: "spline",
        closed: true,
        points: [
          [0, 0],
          [25.4, 0],
          [25.4, 25.4],
          [0, 25.4],
        ],
      },
    ],
  });
  const entity = (feature.feature as Record<string, any>).entities[0];
  assert.equal(entity.btType, "BTMSketchCurveSegment-155");
  assert.equal(entity.internalIds.length, 6, "one id per point plus the two handles");
  const ids = entity.parameters.map((par: Record<string, any>) => par.parameterId);
  assert.deepEqual(ids.filter((i: string) => !i.includes("hasInternalHandle")).sort(),
    [".hasHandlesInSketch", "geometryIsPeriodic", "splinePointCount", "splinePointParamCount"]);
  assert.equal(entity.parameters.length, 2 + 4 + 2, "two booleans, one per point, two counts");
  assert.equal(entity.geometry.btType, "BTCurveGeometryInterpolatedSpline-116");
  assert.equal(entity.geometry.isPeriodic, true);
  assert.equal(entity.geometry.interpolationPoints.length, 8);
  assert.equal(entity.geometry.interpolationPoints[0], 0);
  // the suite runs in inch mode, so 25.4 in is 0.64516 m
  assert.ok(Math.abs(entity.geometry.interpolationPoints[2] - 0.64516) < 1e-12);
});

test("an open spline is a curve segment and a point stays a sketch point", () => {
  const feature = buildSketchFromEntities({
    name: "open",
    plane: "Front",
    entities: [
      { type: "spline", points: [[0, 0], [10, 10]] },
      { type: "point", center: [5, 5], construction: true },
    ],
  });
  const [spline, point] = (feature.feature as Record<string, any>).entities;
  assert.equal(spline.btType, "BTMSketchCurveSegment-155");
  assert.equal(spline.startParam, 0);
  assert.equal(spline.endParam, 1);
  assert.equal(spline.geometry.isPeriodic, false);
  assert.equal(point.btType, "BTMSketchPoint-158");
  assert.equal(point.isConstruction, true);
  assert.ok(Math.abs(point.x - 0.127) < 1e-12);
});

test("a spline needs enough points", () => {
  assert.throws(
    () =>
      buildSketchFromEntities({
        name: "bad",
        plane: "Front",
        entities: [{ type: "spline", closed: true, points: [[0, 0], [1, 1]] }],
      }),
    /at least 3 points/,
  );
});

test("plane names map to Onshape's deterministic ids", () => {
  assert.equal(planeId("Front"), "JCC");
  assert.equal(planeId("top"), "JDC");
  assert.equal(planeId("RIGHT"), "JEC");
  assert.throws(() => planeId("Back"), /Unknown plane/);
});

test("points accept both wire formats", () => {
  assert.deepEqual(parsePoint2("1.5, -2"), [1.5, -2]);
  assert.deepEqual(parsePoint2([0, 3]), [0, 3]);
  assert.throws(() => parsePoint2("1,2,3"), /2D point/);
});

test("a rectangle sketch is four lines in metres", () => {
  const sketch = buildRectangleSketch({ name: "S", plane: "Top", corner1: [0, 0], corner2: [2, 1] }) as any;
  assert.equal(sketch.feature.btType, "BTMSketch-151");
  assert.equal(sketch.feature.parameters[0].queries[0].deterministicIds[0], "JDC");
  assert.equal(sketch.feature.entities.length, 4);

  const first = sketch.feature.entities[0];
  assert.equal(first.btType, "BTMSketchCurveSegment-155");
  // 2 inches along +X, converted to metres.
  assert.ok(Math.abs(first.endParam - 0.0508) < 1e-9, `endParam was ${first.endParam}`);
  assert.equal(first.geometry.dirX, 1);
});

test("degenerate sketch input is rejected before it reaches Onshape", () => {
  assert.throws(() => buildRectangleSketch({ name: "S", plane: "Front", corner1: [0, 0], corner2: [0, 1] }), /differ/);
  assert.throws(
    () => buildSketchFromEntities({ name: "S", plane: "Front", entities: [{ type: "line", start: [0, 0], end: [0, 0] }] }),
    /must be different/,
  );
  assert.throws(
    () => buildSketchFromEntities({ name: "S", plane: "Front", entities: [{ type: "blob" } as never] }),
    /Unknown sketch entity type/,
  );
});

test("construction is honoured on every free-form entity that takes it", () => {
  const sketch = buildSketchFromEntities({
    name: "S",
    plane: "Front",
    entities: [
      { type: "arc", center: [0, 0], radius: 1, startAngle: 0, endAngle: 90, construction: true },
      { type: "arc", center: [0, 0], radius: 1, startAngle: 90, endAngle: 180 },
      { type: "line", start: [0, 0], end: [1, 0], construction: true },
      { type: "circle", center: [0, 0], radius: 0.5, construction: true },
    ],
  }) as any;
  assert.deepEqual(
    sketch.feature.entities.map((entity: any) => entity.isConstruction),
    [true, false, true, true],
  );
});

test("a rectangle sketch comes dimensioned with driving width and height", () => {
  const sketch = buildRectangleSketch({ name: "S", plane: "Top", corner1: [0, 0], corner2: [2, 1] }) as any;
  const constraints = sketch.feature.constraints as Array<Record<string, any>>;
  const types = constraints.map((c) => c.constraintType);
  // Relations first, then the two dimensions.
  assert.deepEqual(types, [
    "HORIZONTAL",
    "VERTICAL",
    "PERPENDICULAR",
    "PARALLEL",
    "PARALLEL",
    "COINCIDENT",
    "COINCIDENT",
    "COINCIDENT",
    "COINCIDENT",
    "LENGTH",
    "LENGTH",
  ]);
  const length = (id: string) => constraints.find((c) => c.entityId === id)!;
  const width = length("rect.width");
  const height = length("rect.height");
  const expression = (dimension: Record<string, any>) =>
    (dimension.parameters as Array<Record<string, any>>).find((p) => p.parameterId === "length")?.expression;
  assert.equal(expression(width), "2 in");
  assert.equal(expression(height), "1 in");
  const target = (dimension: Record<string, any>) =>
    (dimension.parameters as Array<Record<string, any>>).find((p) => p.parameterId === "localFirst")?.value;
  assert.equal(target(width), "rect.0");
  assert.equal(target(height), "rect.1");
});

test("rectangle dimensions can be driven by variables, or skipped", () => {
  const driven = buildRectangleSketch({
    name: "S",
    plane: "Top",
    corner1: [0, 0],
    corner2: [2, 1],
    widthVariable: "w",
    heightVariable: "h",
  }) as any;
  const dims = (driven.feature.constraints as Array<Record<string, any>>).filter((c) => c.constraintType === "LENGTH");
  const expression = (dimension: Record<string, any>) =>
    (dimension.parameters as Array<Record<string, any>>).find((p) => p.parameterId === "length")?.expression;
  assert.deepEqual(dims.map(expression), ["#w", "#h"]);

  const bare = buildRectangleSketch({ name: "S", plane: "Top", corner1: [0, 0], corner2: [2, 1], undimensioned: true }) as any;
  assert.deepEqual(bare.feature.constraints, []);
});

test("a circle sketch carries a diameter dimension, not a radius one", () => {
  const sketch = buildCircleSketch({ name: "C", plane: "Front", center: [0, 0], radius: 0.5 }) as any;
  const constraints = sketch.feature.constraints as Array<Record<string, any>>;
  assert.equal(constraints.length, 1);
  assert.equal(constraints[0].constraintType, "DIAMETER");
  // A RADIUS constraint on this circle representation comes back OVERDEFINED
  // against a live Part Studio; DIAMETER is the form Onshape accepts.
  const expression = (constraints[0].parameters as Array<Record<string, any>>).find((p) => p.parameterId === "length");
  assert.equal(expression?.expression, "1 in");
  const bare = buildCircleSketch({ name: "C", plane: "Front", center: [0, 0], radius: 0.5, undimensioned: true }) as any;
  assert.deepEqual(bare.feature.constraints, []);
});

test("a loft passes its sections as array items under sheetProfilesArray", () => {
  const loft = buildLoft({ name: "L", sectionFeatureIds: ["F1", "F2", "F3"] }) as any;
  const parameters = parametersOf(loft);
  const array = parameters.find((parameter) => parameter.parameterId === "sheetProfilesArray")!;
  assert.equal(array.btType, "BTMParameterArray-2025");
  // Onshape rejects a query list here: the item must be a BTMArrayParameterItem.
  assert.deepEqual(array.items.map((item: any) => item.btType), [
    "BTMArrayParameterItem-1843",
    "BTMArrayParameterItem-1843",
    "BTMArrayParameterItem-1843",
  ]);
  const firstQuery = array.items[0].parameters[0];
  assert.equal(firstQuery.parameterId, "sheetProfileEntities");
  assert.equal(firstQuery.queries[0].btType, "BTMIndividualSketchRegionQuery-140");
  assert.equal(firstQuery.queries[0].featureId, "F1");
  const enums = parameters.filter((parameter) => parameter.btType === "BTMParameterEnum-145").map((parameter) => parameter.value);
  assert.deepEqual(enums, ["SOLID", "NEW", "NEW"]);
  assert.throws(() => buildLoft({ name: "L", sectionFeatureIds: ["F1"] }), /at least two/);
});

test("a negative plane offset becomes a magnitude plus oppositeDirection", () => {
  const negative = buildOffsetPlane({ basePlane: "Right", offset: -20 }) as any;
  const offset = parameter(negative, "offset");
  const opposite = parameter(negative, "oppositeDirection");
  assert.equal(offset.expression, "20 in", "the magnitude, not a negative quantity");
  assert.equal(opposite.value, true);
  const positive = buildOffsetPlane({ basePlane: "Right", offset: 20 }) as any;
  assert.equal(parameter(positive, "oppositeDirection").value, false);
});

test("extrude carries the sketch region, operation and depth expression", () => {
  const extrude = buildExtrude({ name: "E", sketchFeatureId: "FID", depth: 0.25, operationType: "REMOVE" }) as any;
  assert.equal(extrude.btType, "BTFeatureDefinitionCall-1406");
  assert.equal(extrude.feature.featureType, "extrude");
  assert.equal(parameter(extrude, "entities").queries[0].featureId, "FID");
  assert.equal(parameter(extrude, "operationType").value, "REMOVE");
  assert.equal(parameter(extrude, "depth").expression, "0.25 in");
});

test("a blind extrude keeps the payload proven against Onshape", () => {
  const extrude = buildExtrude({ name: "E", sketchFeatureId: "FID", depth: 0.25, operationType: "NEW" }) as any;
  assert.deepEqual(
    parametersOf(extrude).map((param) => param.parameterId),
    ["entities", "operationType", "depth", "oppositeDirection", "defaultScope"],
  );
  assert.equal(parameter(extrude, "oppositeDirection").value, false);
});

test("an extrude can go the opposite way, symmetrically, or through all", () => {
  const opposite = buildExtrude({ name: "E", sketchFeatureId: "F", depth: 1, operationType: "REMOVE", opposite: true }) as any;
  assert.equal(parameter(opposite, "oppositeDirection").value, true);

  const symmetric = buildExtrude({ name: "E", sketchFeatureId: "F", depth: 1, operationType: "NEW", end: "SYMMETRIC" }) as any;
  assert.equal(parameter(symmetric, "symmetric").value, true);
  assert.equal(parameter(symmetric, "depth").expression, "1 in");
  assert.equal(parametersOf(symmetric).some((param) => param.parameterId === "endBound"), false);

  // Through-all needs no depth at all.
  const through = buildExtrude({ name: "H", sketchFeatureId: "F", operationType: "REMOVE", end: "THROUGH_ALL", opposite: true }) as any;
  assert.equal(parameter(through, "endBound").enumName, "BoundingType");
  assert.equal(parameter(through, "endBound").value, "THROUGH_ALL");
  assert.equal(parameter(through, "oppositeDirection").value, true);
  assert.equal(parametersOf(through).some((param) => param.parameterId === "depth"), false);
});

test("extrude options that cannot work are rejected before they reach Onshape", () => {
  assert.throws(
    () => buildExtrude({ name: "E", sketchFeatureId: "F", depth: 1, operationType: "NEW", end: "SYMMETRIC", opposite: true }),
    /no opposite direction/,
  );
  assert.throws(() => buildExtrude({ name: "E", sketchFeatureId: "F", operationType: "NEW" }), /needs a depth/);
  // A variable stands in for the depth.
  const variable = buildExtrude({ name: "E", sketchFeatureId: "F", operationType: "NEW", end: "SYMMETRIC", depthVariable: "w" }) as any;
  assert.equal(parameter(variable, "depth").expression, "#w");
});

test("a variable reference replaces the literal dimension", () => {
  const extrude = buildExtrude({
    name: "E",
    sketchFeatureId: "FID",
    depth: 0,
    operationType: "NEW",
    depthVariable: "wall",
  }) as any;
  assert.equal(parameter(extrude, "depth").expression, "#wall");
});

test("fillet selection prefers explicit ids, then queries, then a feature", () => {
  const byId = buildFillet({ edgeIds: ["EDGE1"], radius: 0.1 }) as any;
  assert.deepEqual(parameter(byId, "entities").queries[0].deterministicIds, ["EDGE1"]);

  const byFeature = buildFillet({ featureId: "FID" }) as any;
  assert.match(parameter(byFeature, "entities").queries[0].queryString, /qCreatedBy\(makeId\("FID"\), EntityType.EDGE\)/);

  const circular = buildFillet({ circular: true }) as any;
  assert.match(parameter(circular, "entities").queries[0].queryString, /GeometryType.CIRCLE/);

  assert.throws(() => resolveEntityQuery("entities", {}), /No selection/);
});

test("subtraction adds the target query, union does not", () => {
  const subtraction = buildBoolean({ operationType: "SUBTRACTION", targetsQuery: "query = qAll();" }) as any;
  assert.equal(parameter(subtraction, "operationType").value, "SUBTRACTION");
  assert.equal(parameter(subtraction, "targets").queries[0].queryString, "query = qAll();");

  const union = buildBoolean({ operationType: "UNION" }) as any;
  assert.equal(parametersOf(union).some((param) => param.parameterId === "targets"), false);
});

test("an offset plane defaults to the Front plane", () => {
  const plane = buildOffsetPlane({ offset: 2 }) as any;
  assert.equal(plane.feature.featureType, "cPlane");
  assert.deepEqual(parameter(plane, "entities").queries[0].deterministicIds, ["JCC"]);
  assert.equal(parameter(plane, "offset").expression, "2 in");
});

test("a mate needs two connectors", () => {
  assert.throws(() => buildAssemblyMate({ mateConnectors: ["one"] }), /at least two/);
  const mate = buildAssemblyMate({ mateType: "REVOLUTE", mateConnectors: ["a", "b"] }) as any;
  assert.equal(mate.feature.btType, "BTMMate-64");
  assert.equal(parameter(mate, "mateType").value, "REVOLUTE");
  assert.equal(parameter(mate, "mateConnectorsQuery").queries.length, 2);
});

test("a mate joins assembly connectors and Part Studio connectors alike", () => {
  const mate = buildAssemblyMate({
    mateType: "SLIDER",
    mateConnectors: ["MAsmConnector", { path: ["MRack/x+y"], connector: "FabC_0.mcRack" }],
  }) as any;
  const [assemblyLevel, partStudio] = parameter(mate, "mateConnectorsQuery").queries;
  assert.deepEqual(assemblyLevel, {
    btType: "BTMFeatureQueryWithOccurrence-157",
    path: [],
    featureId: "MAsmConnector",
    queryData: "",
  });
  // The shape the gripper build proved against Onshape by hand.
  assert.deepEqual(partStudio, {
    btType: "BTMPartStudioMateConnectorQuery-1324",
    path: ["MRack/x+y"],
    featureId: "FabC_0.mcRack",
  });
  assert.throws(
    () => buildAssemblyMate({ mateConnectors: ["a", { path: [], connector: "F.mc" }] }),
    /occurrence path/,
  );
});

test("a mate carries the parameter relations need", () => {
  // Without secondaryAxisAlignment every relation on the mate regenerates with
  // a bare ERROR; this is what kept the gripper's rack and pinion unbuilt.
  const mate = buildAssemblyMate({ mateType: "REVOLUTE", mateConnectors: ["a", "b"] }) as any;
  assert.equal(parameter(mate, "secondaryAxisAlignment").value, "PLUS_X");

  const handWritten = { btType: "BTMMate-64", featureId: "M1", parameters: [{ parameterId: "mateType", value: "SLIDER" }] };
  const ready = mateReadyForRelations(handWritten) as any;
  assert.equal(ready.btType, "BTFeatureDefinitionCall-1406");
  assert.equal(ready.feature.featureId, "M1");
  assert.equal(parameter(ready, "mateType").value, "SLIDER");
  assert.equal(parameter(ready, "secondaryAxisAlignment").value, "PLUS_X");
  assert.equal(mateReadyForRelations(mate.feature), null, "a complete mate is left alone");
});

test("relation degrees of freedom follow the mate types", () => {
  assert.deepEqual(relationDofs("RACK_AND_PINION", ["REVOLUTE", "SLIDER"]), ["Rz", "Tz"]);
  assert.deepEqual(relationDofs("RACK_AND_PINION", ["SLIDER", "REVOLUTE"]), ["Tz", "Rz"]);
  assert.deepEqual(relationDofs("RACK_AND_PINION", ["CYLINDRICAL", "SLIDER"]), ["Rz", "Tz"]);
  assert.deepEqual(relationDofs("GEAR", ["REVOLUTE", "CYLINDRICAL"]), ["Rz", "Rz"]);
  assert.deepEqual(relationDofs("LINEAR", ["SLIDER", "CYLINDRICAL"]), ["Tz", "Tz"]);
  assert.deepEqual(relationDofs("SCREW", ["CYLINDRICAL"]), ["Rz"]);

  assert.throws(() => relationDofs("GEAR", ["REVOLUTE", "SLIDER"]), /two REVOLUTE or CYLINDRICAL/);
  assert.throws(() => relationDofs("RACK_AND_PINION", ["SLIDER", "SLIDER"]), /a REVOLUTE/);
  assert.throws(() => relationDofs("SCREW", ["REVOLUTE"]), /one CYLINDRICAL/);
  assert.throws(() => relationDofs("SCREW", ["CYLINDRICAL", "CYLINDRICAL"]), /exactly one/);
  assert.throws(() => relationDofs("LINEAR", ["SLIDER"]), /exactly two/);
});

test("a relation payload carries the mates' degrees of freedom and its length or ratio", () => {
  const rack = buildMateRelation({
    relationType: "RACK_AND_PINION",
    mates: [
      { featureId: "MRev", dof: "Rz" },
      { featureId: "MSl/d+", dof: "Tz" },
    ],
    distancePerRevolution: 2.5,
  }) as any;
  assert.equal(rack.feature.btType, "BTMMateRelation-1412");
  assert.equal(rack.feature.featureType, "mateRelation");
  assert.equal(parameter(rack, "relationType").value, "RACK_AND_PINION");
  assert.deepEqual(
    parameter(rack, "matesQuery").queries.map((query: any) => [query.btType, query.featureId, query.queryData]),
    [
      ["BTMFeatureQueryWithOccurrence-157", "MRev", "Rz"],
      ["BTMFeatureQueryWithOccurrence-157", "MSl/d+", "Tz"],
    ],
  );
  assert.equal(parameter(rack, "relationLength").expression, "2.5 in");
  assert.equal(parameter(rack, "reverseDirection").value, false);
  assert.equal(parametersOf(rack).some((param) => param.parameterId === "relationRatio"), false);

  const gear = buildMateRelation({
    relationType: "GEAR",
    mates: [
      { featureId: "A", dof: "Rz" },
      { featureId: "B", dof: "Rz" },
    ],
    ratio: 3,
    reverse: true,
  }) as any;
  assert.equal(parameter(gear, "relationRatio").expression, "3");
  assert.equal(parameter(gear, "reverseDirection").value, true);

  assert.throws(
    () => buildMateRelation({ relationType: "SCREW", mates: [{ featureId: "C", dof: "Rz" }] }),
    /distance per revolution/,
  );
  assert.throws(
    () => buildMateRelation({ relationType: "LINEAR", mates: [], ratio: 0 }),
    /positive ratio/,
  );
});

test("mate values convert between inches and degrees and Onshape's metres and radians", () => {
  assert.ok(Math.abs(mateValueFromUser("translationZ", 1) - 0.0254) < 1e-12);
  assert.ok(Math.abs(mateValueFromUser("rotationZ", 90) - Math.PI / 2) < 1e-12);
  assert.ok(Math.abs(mateValueToUser("translationX", 0.0127) - 0.5) < 1e-12);
  assert.ok(Math.abs(mateValueToUser("rotationY", Math.PI) - 180) < 1e-12);
});

test("no parameter carries libraryRelationType", () => {
  // Onshape rejects the whole feature with BTWeirdStringValueException when a
  // parameter carries libraryRelationType: "NONE"; its own features use
  // "DEFAULT". Omitting it is accepted, so nothing here may emit it.
  const payloads = [
    buildExtrude({ name: "E", sketchFeatureId: "F", depth: 1, operationType: "NEW" }),
    buildFillet({ selectAll: true }),
    buildBoolean({ operationType: "UNION" }),
    buildOffsetPlane({}),
    buildRectangleSketch({ name: "S", plane: "Front", corner1: [0, 0], corner2: [1, 1] }),
    buildAssignVariable({ name: "wall", expression: "0.125 in" }),
    buildAssemblyMate({ mateConnectors: ["a", "b"] }),
    buildMateRelation({ relationType: "GEAR", mates: [{ featureId: "a", dof: "Rz" }] }),
  ];
  assert.equal(JSON.stringify(payloads).includes("libraryRelationType"), false);
});

test("variable types are inferred from the expression's units", () => {
  assert.equal(inferVariableType("0.125 in"), "LENGTH");
  assert.equal(inferVariableType("30 deg"), "ANGLE");
  assert.equal(inferVariableType("6"), "NUMBER");
  assert.equal(inferVariableType("#a + #b"), "ANY");
});

test("assignVariable writes the expression into the parameter for its type", () => {
  const length = buildAssignVariable({ name: "wall", expression: "0.125 in", description: "wall thickness" }) as any;
  assert.equal(length.feature.featureType, "assignVariable");
  assert.equal(parameter(length, "mode").value, "ASSIGNED");
  assert.equal(parameter(length, "variableType").value, "LENGTH");
  assert.equal(parameter(length, "name").value, "wall");
  assert.equal(parameter(length, "lengthValue").expression, "0.125 in");
  assert.equal(parameter(length, "description").value, "wall thickness");

  // Regression: the feature name is a template, so "#wall = 0.125 in" showed
  // as "? = 0.125 in" in the feature list. Onshape's own name, plus the hidden
  // value parameter it displays, is what a Variable made in the UI carries.
  assert.equal(length.feature.name, "###name = #value");
  assert.equal(parameter(length, "value").expression, "0.125 in");

  const count = buildAssignVariable({ name: "turns", expression: "6" }) as any;
  assert.equal(parameter(count, "variableType").value, "NUMBER");
  assert.equal(parameter(count, "numberValue").expression, "6");
  assert.equal(parameter(count, "value").expression, "6");
});

test("a center-anchored rectangle carries the middle point, MIDPOINT relations and an origin tie", () => {
  const feature = buildToolRectangleSketch({
    name: "rect",
    plane: "Top",
    corner1: [-50, -25],
    corner2: [50, 25],
    anchor: "center",
  });
  const body = feature.feature as Record<string, any>;
  const ids = body.entities.map((e: Record<string, any>) => e.entityId);
  assert.ok(ids.includes("rect.middle"));
  const types = body.constraints.map((c: Record<string, any>) => c.constraintType);
  // one MIDPOINT plus the origin tie is enough; a second one over-constrains the sketch
  assert.equal(types.filter((t: string) => t === "MIDPOINT").length, 1);
  const origin = body.constraints.find((c: Record<string, any>) =>
    (c.parameters as Array<Record<string, any>>).some((p) => p.parameterId === "externalSecond"));
  const external = (origin.parameters as Array<Record<string, any>>).find(
    (p) => p.parameterId === "externalSecond",
  ) as Record<string, any>;
  assert.equal(external.btType, "BTMParameterQueryList-148", "origin is a query, never coordinates");
  assert.deepEqual(external?.queries[0].deterministicIds, ["IB"]);
  assert.ok(origin, "centre rectangle must be tied to the origin as an external reference");
  assert.equal(origin.constraintType, "COINCIDENT");
});

test("a filleted corner is trimmed, keeps a visualSharp point and gets the fillet relations", () => {
  const feature = buildToolRectangleSketch({
    name: "rect",
    plane: "Top",
    corner1: [0, 0],
    corner2: [80, 40],
    anchor: "center",
    fillets: [
      { corner: "tr", radius: 10 },
      { corner: "bl", radius: 10 },
    ],
  });
  const body = feature.feature as Record<string, any>;
  const ids = body.entities.map((e: Record<string, any>) => e.entityId);
  assert.ok(ids.includes("fillet.0.0.visualSharp"));
  assert.ok(ids.includes("fillet.0.0.filletArc"));
  const bottom = body.entities.find((e: Record<string, any>) => e.entityId === "rect.bottom");
  // the bottom line starts 10 mm in because that corner is filleted
  // this suite runs in inch mode, so the 10-unit fillet radius is 0.254 m
  assert.ok(Math.abs(bottom.geometry.pntX - 0.254) < 1e-9, "bottom line trimmed by the fillet radius");
  const types = body.constraints.map((c: Record<string, any>) => c.constraintType);
  assert.equal(types.filter((t: string) => t === "TANGENT").length, 4, "two tangencies per filleted corner");
  // each fillet keeps its own driving radius: an EQUAL relation would make one of them
  // impossible to edit on its own, which the solver rejects in the UI
  assert.equal(types.filter((t: string) => t === "RADIUS").length, 2, "one radius dimension per filleted corner");
  assert.equal(types.filter((t: string) => t === "EQUAL").length, 0, "no EQUAL between fillets");
  const tagged = body.constraints.filter((c: Record<string, any>) =>
    (c.parameters as Array<Record<string, any>>).some((p) => p.parameterId === "sketchToolType" && p.value === "FILLET"));
  assert.ok(tagged.length >= 12, "fillet-generated relations carry sketchToolType");
});

test("circumcircleOf returns the centre and radius of the circle through three points", () => {
  const { center, radius } = circumcircleOf([0, 0], [10, 0], [0, 10]);
  assert.ok(Math.abs(center[0] - 5) < 1e-9 && Math.abs(center[1] - 5) < 1e-9);
  assert.ok(Math.abs(radius - Math.sqrt(50)) < 1e-9);

  // a right triangle whose hypotenuse is horizontal: the centre lands on its midpoint
  const wide = circumcircleOf([0, 0], [100, 0], [0, 60]);
  assert.ok(Math.abs(wide.center[0] - 50) < 1e-9 && Math.abs(wide.center[1] - 30) < 1e-9);
  assert.ok(Math.abs(wide.radius - Math.hypot(50, 30)) < 1e-9);
});

test("circumcircleOf rejects collinear and coincident points", () => {
  assert.throws(() => circumcircleOf([0, 0], [10, 0], [20, 0]), /non-collinear/);
  assert.throws(() => circumcircleOf([0, 0], [0, 0], [10, 5]), /non-collinear/);
});

test("a three-point circle stores only the circle, like the UI", () => {
  const feature = buildCircleSketch({
    name: "circle",
    plane: "Top",
    mode: "three_point",
    through: [[0, 0], [100, 0], [0, 60]],
  });
  const body = feature.feature as Record<string, any>;
  assert.equal(body.entities.length, 1, "the three points are discarded");
  assert.equal(body.entities[0].entityId, "circle.1");
  assert.equal(body.entities[0].centerId, "circle.1.center");
  const radius = body.entities[0].geometry.radius;
  assert.ok(Math.abs(radius - Math.hypot(50, 30) * 0.0254) < 1e-9, "circumradius, converted to metres");
  const dims = body.constraints.filter((c: Record<string, any>) => c.constraintType === "DIAMETER");
  assert.equal(dims.length, 1, "one driving diameter by default");
});

test("a circle can carry a radius dimension and an origin tie instead", () => {
  const feature = buildCircleSketch({
    name: "circle",
    plane: "Top",
    center: [0, 0],
    radius: 10,
    dimension: "radius",
    pin: "origin",
  });
  const body = feature.feature as Record<string, any>;
  const types = body.constraints.map((c: Record<string, any>) => c.constraintType);
  assert.ok(types.includes("RADIUS") && !types.includes("DIAMETER"), "radius dimension replaces the diameter");
  const tie = body.constraints.find((c: Record<string, any>) => c.constraintType === "COINCIDENT");
  assert.ok(tie, "origin tie present");
  const external = (tie.parameters as Array<Record<string, any>>).find((p) => p.parameterId === "externalSecond");
  assert.deepEqual(external?.queries[0].deterministicIds, ["IB"]);
  const radiusParam = (body.constraints.find((c: Record<string, any>) => c.constraintType === "RADIUS").parameters as Array<Record<string, any>>)
    .find((p) => p.parameterId === "radiusDisplay");
  assert.equal(radiusParam?.value, "RADIAL");
});

test("a sweep with twist writes the SweepTwistType parameters", () => {
  const feature = buildSweep({
    name: "sweep",
    profileSketchFeatureId: "p1",
    pathSketchFeatureId: "p2",
    operationType: "NEW",
    twist: { type: "TURNS", turns: 2, ccw: false },
  });
  const body = feature.feature as Record<string, any>;
  const ids = body.parameters.map((p: Record<string, any>) => p.parameterId);
  assert.ok(ids.includes("hasTwist") && ids.includes("twistType") && ids.includes("turns") && ids.includes("ccw"));
  assert.equal(body.parameters.find((p: Record<string, any>) => p.parameterId === "hasTwist").value, true);
  const twistType = body.parameters.find((p: Record<string, any>) => p.parameterId === "twistType");
  assert.equal(twistType.value, "TURNS");
  assert.equal(twistType.enumName, "SweepTwistType");
});

test("a plain sweep leaves twist off", () => {
  const feature = buildSweep({
    name: "sweep",
    profileSketchFeatureId: "p1",
    pathSketchFeatureId: "p2",
    operationType: "NEW",
  });
  const body = feature.feature as Record<string, any>;
  assert.equal(body.parameters.find((p: Record<string, any>) => p.parameterId === "hasTwist").value, false);
  assert.ok(!body.parameters.some((p: Record<string, any>) => p.parameterId === "twistType"));
});

test("a helix carries the native parameter set", () => {
  const feature = buildHelix({
    name: "helix",
    axisType: "SURFACE",
    entityIds: ["F1"],
    pathType: "TURNS",
    revolutions: 3,
    height: 40,
    handedness: "CCW",
  });
  const body = feature.feature as Record<string, any>;
  const params = new Map(body.parameters.map((p: Record<string, any>) => [p.parameterId, p]));
  assert.equal(body.featureType, "helix");
  assert.equal((params.get("axisType") as any).value, "SURFACE");
  assert.equal((params.get("axisType") as any).enumName, "AxisType");
  assert.equal((params.get("handedness") as any).value, "CCW");
  assert.equal((params.get("handedness") as any).enumName, "Direction");
  assert.equal((params.get("pathType") as any).enumName, "PathType");
  const entities = params.get("entities") as any;
  assert.equal(entities.queries[0].deterministicIds[0], "F1");
});

test("loft end conditions use the LoftEndDerivativeType enum", () => {
  const feature = buildLoft({
    name: "loft",
    sectionFeatureIds: ["s1", "s2"],
    startCondition: "TANGENT_TO_PROFILE",
    endCondition: "TANGENT_TO_PROFILE",
  });
  const body = feature.feature as Record<string, any>;
  const start = body.parameters.find((p: Record<string, any>) => p.parameterId === "startCondition");
  assert.equal(start.enumName, "LoftEndDerivativeType");
  assert.equal(start.value, "TANGENT_TO_PROFILE");
  assert.ok(body.parameters.some((p: Record<string, any>) => p.parameterId === "startMagnitude"));
});

test("a loft guide item carries all three parameters the spec requires", () => {
  const feature = buildLoft({ name: "loft", sectionFeatureIds: ["s1", "s2"], guideIds: ["JKF"] });
  const body = feature.feature as Record<string, any>;
  assert.equal(body.parameters.find((p: Record<string, any>) => p.parameterId === "addGuides").value, true);
  const guides = body.parameters.find((p: Record<string, any>) => p.parameterId === "guidesArray");
  const item = guides.items[0];
  assert.equal(item.btType, "BTMArrayParameterItem-1843");
  const ids = item.parameters.map((p: Record<string, any>) => p.parameterId);
  assert.deepEqual(ids, ["guideEntities", "guideDerivativeType", "guideDerivativeMagnitude"]);
  const query = item.parameters[0].queries[0];
  assert.equal(query.btType, "BTMIndividualQuery-138");
  assert.deepEqual(query.geometryIds, ["JKF"]);
  assert.deepEqual(query.deterministicIds, [], "a short id must not ride in deterministicIds for a guide");
});

test("buildFeatureFromSpec turns plain values into the parameters the spec asks for", () => {
  const spec = {
    featureType: "moveFace",
    name: "moveFace",
    parameters: [
      { id: "outputType", type: "enum", enumName: "MoveFaceOutputType", default: "MOVE", options: ["MOVE", "CREATE"], required: false, conditional: false, name: "" },
      { id: "moveFaceType", type: "enum", enumName: "MoveFaceType", default: "OFFSET", options: ["OFFSET", "TRANSLATE", "ROTATE"], required: false, conditional: false, name: "" },
      { id: "offsetDistance", type: "quantity", enumName: "", default: "0.005", options: [], required: false, conditional: true, name: "" },
      { id: "reFillet", type: "bool", enumName: "", default: "True", options: [], required: false, conditional: true, name: "" },
      { id: "moveFaces", type: "query", enumName: "", default: "", options: [], required: false, conditional: true, name: "" },
    ],
  };
  const feature = buildFeatureFromSpec({
    featureType: "moveFace",
    name: "Offset face",
    values: { moveFaceType: "translate", offsetDistance: 10, reFillet: false, moveFaces: ["JHK"] },
    spec,
  }) as Record<string, any>;
  const body = feature.feature as Record<string, any>;
  const params = new Map(body.parameters.map((p: Record<string, any>) => [p.parameterId, p]));
  assert.equal((params.get("moveFaceType") as any).value, "TRANSLATE", "enum matched case-insensitively");
  assert.equal((params.get("moveFaceType") as any).enumName, "MoveFaceType");
  assert.equal((params.get("offsetDistance") as any).expression, "10 in", "length converted with the suite unit");
  assert.equal((params.get("reFillet") as any).value, false);
  assert.deepEqual((params.get("moveFaces") as any).queries[0].deterministicIds, ["JHK"]);
});

test("buildFeatureFromSpec rejects unknown ids, bad enum values and array parameters", () => {
  const spec = {
    featureType: "demo",
    name: "demo",
    parameters: [
      { id: "kind", type: "enum", enumName: "DemoKind", default: "A", options: ["A", "B"], required: false, conditional: false, name: "" },
      { id: "items", type: "array", enumName: "", default: "", options: [], required: false, conditional: false, name: "" },
    ],
  };
  assert.throws(() => buildFeatureFromSpec({ featureType: "demo", name: "d", values: { nope: 1 }, spec }), /Not a parameter/);
  assert.throws(() => buildFeatureFromSpec({ featureType: "demo", name: "d", values: { kind: "C" }, spec }), /not a value of kind/);
  assert.throws(() => buildFeatureFromSpec({ featureType: "demo", name: "d", values: { items: [] }, spec }), /array parameter/);
});

test("query values accept feature: and region: prefixes", () => {
  const spec = {
    featureType: "demo",
    name: "demo",
    parameters: [
      { id: "profiles", type: "query", enumName: "", default: "", options: [], required: false, conditional: false, name: "" },
    ],
  };
  const fromFeature = buildFeatureFromSpec({ featureType: "demo", name: "d", values: { profiles: "feature:Fabc_1" }, spec }) as Record<string, any>;
  const q1 = fromFeature.feature.parameters[0].queries[0];
  assert.match(q1.queryString, /qCreatedBy\(id \+ "Fabc_1"\)/);

  const fromRegion = buildFeatureFromSpec({ featureType: "demo", name: "d", values: { profiles: "region:Fabc_1" }, spec }) as Record<string, any>;
  const q2 = fromRegion.feature.parameters[0].queries[0];
  assert.match(q2.queryString, /qSketchRegion\(id \+ "Fabc_1"\)/);
});

test("a split names its tool by feature and its targets by body id", () => {
  const feature = buildSplit({
    name: "split",
    targetIds: ["JHD"],
    toolFeature: "Fplane_1",
    keepBothSides: true,
  });
  const body = feature.feature as Record<string, any>;
  assert.equal(body.featureType, "splitPart");
  const params = new Map(body.parameters.map((p: Record<string, any>) => [p.parameterId, p]));
  assert.equal((params.get("splitType") as any).value, "PART");
  assert.equal((params.get("splitType") as any).enumName, "SplitType");
  assert.deepEqual((params.get("targets") as any).queries[0].deterministicIds, ["JHD"]);
  const tool = (params.get("tool") as any).queries[0];
  assert.match(tool.queryString, /qCreatedBy\(id \+ "Fplane_1"\)/);
  assert.deepEqual((params.get("faceTools") as any).queries[0].deterministicIds, [], "empty face queries stay present");
});

test("a wrap keeps its anchors and uses geometry ids for source and destination", () => {
  const feature = buildWrap({ name: "wrap", sourceIds: ["JKW"], destinationIds: ["JHC"], operationType: "REMOVE" });
  const body = feature.feature as Record<string, any>;
  assert.equal(body.featureType, "wrap");
  const params = new Map(body.parameters.map((p: Record<string, any>) => [p.parameterId, p]));
  assert.deepEqual((params.get("source") as any).queries[0].deterministicIds, ["JKW"]);
  assert.deepEqual((params.get("destination") as any).queries[0].deterministicIds, ["JHC"]);
  assert.deepEqual((params.get("sourceAnchor") as any).queries[0].deterministicIds, [], "anchors stay present but empty");
  assert.equal((params.get("operationType") as any).value, "REMOVE");
});

test("a fill pairs every edge group with its own continuity", () => {
  const feature = buildFill({
    name: "fill",
    edgeGroups: [
      { ids: ["JAA"] },
      { ids: ["JAB", "JAC"], continuity: "G1" },
    ],
  });
  const body = feature.feature as Record<string, any>;
  assert.equal(body.featureType, "fill");
  const edges = body.parameters.find((p: Record<string, any>) => p.parameterId === "edges");
  assert.equal(edges.items.length, 2);
  const first = edges.items[0].parameters;
  // every fill item carries continuity, adjacentFaces and entities — omitting adjacentFaces is
  // rejected by the API as "does not match its feature spec"
  assert.deepEqual(first.map((p: Record<string, any>) => p.parameterId), ["continuity", "adjacentFaces", "entities"]);
  assert.equal(first[0].enumName, "GeometricContinuity");
  assert.equal(first[0].value, "G0");
  assert.equal(edges.items[1].parameters[0].value, "G1");
});

test("a boundary surface writes both profile arrays with their conditions", () => {
  const feature = buildBoundarySurface({
    name: "bs",
    uProfiles: [{ ids: ["JQB"], condition: "MATCH_CURVATURE", magnitude: 2 }],
    vProfiles: [{ ids: ["JHZ"], condition: "NORMAL_TO_PROFILE" }],
  });
  const body = feature.feature as Record<string, any>;
  const u = body.parameters.find((p: Record<string, any>) => p.parameterId === "uProfilesArray");
  const item = u.items[0].parameters;
  // five parameters — uDirection is the one that is easy to miss, and its absence is rejected as
  // "Parameter uProfilesArray … does not match its feature spec"
  assert.deepEqual(item.map((p: Record<string, any>) => p.parameterId), [
    "uProfileEntities",
    "uCondition",
    "uMagnitude",
    "uReference",
    "uDirection",
  ]);
  assert.equal(item[1].enumName, "BSurfEndDerivativeType");
  assert.equal(item[1].value, "MATCH_CURVATURE");
  assert.equal(item[2].expression, "2");
  assert.deepEqual(item[3].queries, []);
  assert.equal(item[0].filter, null);
});

test("a sweep can follow a curve feature instead of a sketch", () => {
  const feature = buildSweep({
    name: "spring",
    profileSketchFeatureId: "Fwire",
    pathFeatureId: "Fhelix",
    operationType: "NEW",
  });
  const body = feature.feature as Record<string, any>;
  const path = body.parameters.find((p: Record<string, any>) => p.parameterId === "path");
  assert.match(path.queries[0].queryString, /qCreatedBy\(id \+ "Fhelix", EntityType.EDGE\)/);
});

test("a pierce relation points at an external curve feature", () => {
  const feature = buildSketchFromEntities({
    name: "profile",
    plane: "Front",
    entities: [{ type: "circle", center: [0, 0], radius: 3 }],
    constraints: [{ type: "pierce", first: "e0.center", second: "Fcurve_1" }],
  });
  const body = feature.feature as Record<string, any>;
  const pierce = body.constraints[0];
  assert.equal(pierce.constraintType, "PIERCE");
  assert.equal(pierce.parameters[0].value, "e0.center");
  const external = pierce.parameters[1];
  assert.match(external.queries[0].queryString, /qCreatedBy\(id \+ "Fcurve_1", EntityType.EDGE\)/);
});

test("a construction plane can be a curve point, not just an offset", () => {
  const feature = buildConstructionPlane({ name: "pl", type: "CURVE_POINT", ids: ["JKC"] });
  const body = feature.feature as Record<string, any>;
  const params = new Map(body.parameters.map((p: Record<string, any>) => [p.parameterId, p]));
  assert.equal(body.featureType, "cPlane");
  assert.equal((params.get("cplaneType") as any).value, "CURVE_POINT");
  assert.equal((params.get("cplaneType") as any).enumName, "CPlaneType");
  assert.deepEqual((params.get("entities") as any).queries[0].deterministicIds, ["JKC"]);
  assert.ok(params.has("flipNormal") && params.has("width") && params.has("height"));
});

test("delete bodies and intersection curve carry their queries", () => {
  const del = buildDeleteBodies({ entityIds: ["JHD"] }).feature as Record<string, any>;
  assert.equal(del.featureType, "deleteBodies");
  const entities = del.parameters.find((p: Record<string, any>) => p.parameterId === "entities");
  assert.deepEqual(entities.queries[0].deterministicIds, ["JHD"]);

  const curve = buildIntersectionCurve({ group1: ["JHC"], group2: ["JKC"] }).feature as Record<string, any>;
  assert.equal(curve.featureType, "intersectionCurve");
  const g1 = curve.parameters.find((p: Record<string, any>) => p.parameterId === "group1");
  const g2 = curve.parameters.find((p: Record<string, any>) => p.parameterId === "group2");
  assert.deepEqual(g1.queries[0].deterministicIds, ["JHC"]);
  assert.deepEqual(g2.queries[0].deterministicIds, ["JKC"]);
  assert.throws(() => buildIntersectionCurve({ group1: [], group2: ["x"] }), /at least one entity/);
});

test("a curve-point plane supplies the curve and one of its vertices", () => {
  const feature = buildConstructionPlane({ name: "pl", type: "CURVE_POINT", curveFeatureId: "Fcurve_1" });
  const body = feature.feature as Record<string, any>;
  const entities = body.parameters.find((p: Record<string, any>) => p.parameterId === "entities");
  const query = entities.queries[0].queryString;
  assert.match(query, /EntityType\.EDGE/);
  assert.match(query, /qNthElement\(qCreatedBy\(id \+ "Fcurve_1", EntityType\.VERTEX\), 0\)/);
});

test("draft uses the parameter id the feature spec declares", () => {
  const f = buildDraft({ faceIds: ["JHA", "JHB"], neutralIds: ["JHC"], angle: 3 });
  const params = parametersOf(f as any);
  const pull = params.find((p) => p.parameterId === "pullDirection");
  assert.ok(pull, "pullDirection must be present — the spec's id, not oppositeDirection");
  assert.equal(pull.value, false);
  assert.equal(params.find((p) => p.parameterId === "draftFaces")?.queries?.[0]?.deterministicIds?.[0], "JHA");
});

test("thicken is wrapped in the definition-call envelope", () => {
  const f = buildThicken({
    name: "sheet", sketchFeatureId: "SK1", thickness: 2, operationType: "NEW",
  });
  assert.equal((f as any).btType, "BTFeatureDefinitionCall-1406");
  assert.equal((f as any).feature.featureType, "thicken");
  const t1 = parametersOf(f as any).find((p) => p.parameterId === "thickness1");
  assert.match(String(t1?.expression), /^2\s+(mm|in)$/);
});

test("fill sends the full parameter list and three-parameter edge items", () => {
  const f = buildFill({ edgeGroups: [{ ids: ["JLA", "JLB"], continuity: "G0" }] });
  const params = parametersOf(f as any);
  const ids = params.map((p) => p.parameterId);
  for (const id of ["preselectedEntities", "surfaceOperationType", "edges", "addGuides", "guideEntities",
    "constraintMode", "sampleSize", "showIsocurves", "curveCount", "defaultSurfaceScope", "booleanSurfaceScope"]) {
    assert.ok(ids.includes(id), `fill must send ${id}`);
  }
  const item = params.find((p) => p.parameterId === "edges")?.items?.[0];
  const itemIds = (item?.parameters ?? []).map((p: any) => p.parameterId);
  assert.deepEqual(itemIds, ["continuity", "adjacentFaces", "entities"]);
});

test("wrap carries a merge scope and the boolean scope query", () => {
  const f = buildWrap({ sourceIds: ["JHA"], destinationIds: ["JHB"], operationType: "REMOVE" });
  const params = parametersOf(f as any);
  assert.equal(params.find((p) => p.parameterId === "defaultScope")?.value, true,
    "an ADD/REMOVE wrap without a scope has no target body");
  assert.ok(params.find((p) => p.parameterId === "booleanScope"), "booleanScope must be present");
});

test("a slot is two lines and two tangent semicircles", () => {
  const f = buildSlotSketch({ name: "slot", plane: "Front", length: 50, width: 10 }) as any;
  const entities = f.feature.entities;
  assert.equal(entities.length, 4);
  const kinds = entities.map((e: any) => e.geometry.btType);
  assert.equal(kinds.filter((k: string) => k.includes("Circle")).length, 2);
  assert.equal(kinds.filter((k: string) => k.includes("Line")).length, 2);
  const constraints = f.feature.constraints.map((c: any) => c.constraintType);
  assert.equal(constraints.filter((c: string) => c === "TANGENT").length, 4);
  assert.ok(constraints.includes("EQUAL"));

  const wide = buildSlotSketch({ name: "slot", plane: "Front", length: 40, width: 10, mode: "center_to_center" }) as any;
  const bottom = wide.feature.entities.find((e: any) => e.entityId === "slot.bottom");
  assert.ok(Math.abs(bottom.endParam - toMeters(40)) < 1e-9, "centre-to-centre 40 plus one width gives an overall 50");

  const centred = buildSlotSketch({ name: "slot", plane: "Front", length: 50, width: 10, centered: true }) as any;
  const arc = centred.feature.entities.find((e: any) => e.entityId === "slot.left");
  assert.ok(Math.abs(arc.geometry.xCenter - toMeters(-20)) < 1e-9, "centred slot starts at -25, so the left arc centre is at -20");
});

test("a polygon writes one line per side with equal relations", () => {
  const f = buildPolygonSketch({ name: "hex", plane: "Front", sides: 6, radius: 20 }) as any;
  assert.equal(f.feature.entities.length, 6);
  assert.equal(f.feature.constraints.length, 5);
  const first = f.feature.entities[0].geometry;
  assert.ok(Math.abs(first.pntX - toMeters(20)) < 1e-9, "first vertex sits on +X at the vertex radius");
  const circ = buildPolygonSketch({ name: "hex", plane: "Front", sides: 6, radius: 20, circumscribed: true }) as any;
  assert.ok(Math.abs(circ.feature.entities[0].geometry.pntX - toMeters(23.094)) < 1e-6, "apothem 20 gives a 23.094 vertex radius");
});

test("a chamfered rectangle trims the sides and adds one cut per corner", () => {
  const f = buildChamferRectangleSketch({
    name: "plate", plane: "Front", corner1: [0, 0], corner2: [40, 30], distance: 5,
  }) as any;
  assert.equal(f.feature.entities.length, 8);
  const bottom = f.feature.entities.find((e: any) => e.entityId === "rect.bottom");
  assert.ok(Math.abs(bottom.geometry.pntX - toMeters(5)) < 1e-9, "bottom starts 5 mm in");
  const two = buildChamferRectangleSketch({
    name: "plate", plane: "Front", corner1: [0, 0], corner2: [40, 30], distance: 5, corners: ["bl", "tr"],
  }) as any;
  assert.equal(two.feature.entities.length, 6);
});

test("a three-point arc passes through its middle point", () => {
  const f = buildSketchFromEntities({
    name: "arc", plane: "Front",
    entities: [{ type: "arc3", start: [0, 0], middle: [10, 10], end: [20, 0] }],
  }) as any;
  const arc = f.feature.entities[0];
  assert.ok(Math.abs(arc.geometry.xCenter - toMeters(10)) < 1e-9);
  assert.ok(Math.abs(arc.geometry.yCenter) < 1e-9);
  assert.ok(Math.abs(arc.geometry.radius - toMeters(10)) < 1e-9);
});
