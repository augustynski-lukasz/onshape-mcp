import "./support/inch-mode.js";

import assert from "node:assert/strict";
import { test } from "node:test";

import { buildExtrude, buildFillet, buildOffsetPlane } from "../src/builders/features.js";
import { buildRectangleSketch } from "../src/builders/sketch.js";
import { buildMateRelation, mateValueField, mateValueFromUser, mateValueToUser } from "../src/builders/assembly.js";
import { pQuantity } from "../src/builders/params.js";
import {
  fromCubicMeters,
  fromMeters,
  fsUnitName,
  lengthUnit,
  toMeters,
  unitDefault,
  unitName,
  unitWord,
  volumeUnit,
} from "../src/units.js";

function withUnit<T>(unit: string | undefined, run: () => T): T {
  const before = process.env.ONSHAPE_LENGTH_UNIT;
  try {
    if (unit === undefined) delete process.env.ONSHAPE_LENGTH_UNIT;
    else process.env.ONSHAPE_LENGTH_UNIT = unit;
    return run();
  } finally {
    if (before === undefined) delete process.env.ONSHAPE_LENGTH_UNIT;
    else process.env.ONSHAPE_LENGTH_UNIT = before;
  }
}

test("millimetres are the default when ONSHAPE_LENGTH_UNIT is unset", () => {
  withUnit(undefined, () => {
    assert.equal(lengthUnit(), "mm");
    assert.equal(unitWord(), "mm");
    assert.equal(unitName(), "millimetres");
    assert.equal(fsUnitName(), "millimeter");
    assert.equal(volumeUnit(), "mm3");
  });
});

test("the unit can be chosen by name, and the aliases all land on mm or in", () => {
  for (const value of ["mm", "MM", "millimeter", "millimetres", "metric"]) {
    withUnit(value, () => assert.equal(lengthUnit(), "mm", value));
  }
  for (const value of ["in", "inch", "inches", "imperial"]) {
    withUnit(value, () => assert.equal(lengthUnit(), "in", value));
  }
});

test("an unknown unit fails loudly instead of silently modelling in the wrong scale", () => {
  withUnit("furlong", () => assert.throws(() => lengthUnit(), /ONSHAPE_LENGTH_UNIT must be mm or in/));
});

test("lengths convert at the boundary: metres in both directions, and cubed for volume", () => {
  withUnit("mm", () => {
    assert.equal(toMeters(25), 0.025);
    assert.equal(fromMeters(0.025), 25);
    assert.ok(Math.abs(fromCubicMeters(1e-6) - 1000) < 1e-9);
    assert.equal(unitDefault(2.5, 0.1), 2.5);
  });
  withUnit("in", () => {
    assert.equal(toMeters(1), 0.0254);
    assert.ok(Math.abs(fromMeters(0.0254) - 1) < 1e-12);
    assert.ok(Math.abs(fromCubicMeters(0.0254 ** 3) - 1) < 1e-9);
    assert.equal(unitDefault(2.5, 0.1), 0.1);
  });
});

test("feature expressions carry the active unit", () => {
  withUnit("mm", () => {
    const quantity = pQuantity("depth", 25) as Record<string, any>;
    assert.equal(quantity.expression, "25 mm");

    const extrude = buildExtrude({ name: "E", sketchFeatureId: "S", depth: 12, operationType: "NEW" }) as any;
    const depth = extrude.feature.parameters.find((parameter: any) => parameter.parameterId === "depth");
    assert.equal(depth.expression, "12 mm");

    const fillet = buildFillet({ edgeIds: ["E1"] }) as any;
    const radius = fillet.feature.parameters.find((parameter: any) => parameter.parameterId === "radius");
    assert.equal(radius.expression, "2.5 mm", "the metric default radius, not 0.1");

    const plane = buildOffsetPlane({ basePlane: "Front" }) as any;
    const offset = plane.feature.parameters.find((parameter: any) => parameter.parameterId === "offset");
    assert.equal(offset.expression, "25 mm");
  });
  withUnit("in", () => {
    const quantity = pQuantity("depth", 1) as Record<string, any>;
    assert.equal(quantity.expression, "1 in");
  });
});

test("rectangle dimensions carry the active unit", () => {
  withUnit("mm", () => {
    const sketch = buildRectangleSketch({ name: "R", plane: "Front", corner1: [0, 0], corner2: [100, 50] }) as any;
    const dims = (sketch.feature.constraints as Array<Record<string, any>>).filter((c) => c.constraintType === "LENGTH");
    const expressions = dims.map(
      (dimension) =>
        (dimension.parameters as Array<Record<string, any>>).find((p) => p.parameterId === "length")?.expression,
    );
    assert.deepEqual(expressions, ["100 mm", "50 mm"]);
  });
  withUnit("in", () => {
    const sketch = buildRectangleSketch({ name: "R", plane: "Front", corner1: [0, 0], corner2: [2, 1] }) as any;
    const dims = (sketch.feature.constraints as Array<Record<string, any>>).filter((c) => c.constraintType === "LENGTH");
    const first = (dims[0].parameters as Array<Record<string, any>>).find((p) => p.parameterId === "length");
    assert.equal(first?.expression, "2 in");
  });
});

test("sketch geometry is converted to metres from millimetres", () => {
  withUnit("mm", () => {
    const sketch = buildRectangleSketch({ name: "R", plane: "Front", corner1: [0, 0], corner2: [100, 50] }) as any;
    const entities = sketch.feature.entities as any[];
    assert.equal(entities.length, 4);
    const xs = entities.map((entity) => Math.abs(Number(entity.geometry.pntX)));
    const ys = entities.map((entity) => Math.abs(Number(entity.geometry.pntY)));
    assert.ok(Math.abs(Math.max(...xs) - 0.1) < 1e-12, `100 mm is 0.1 m; got ${Math.max(...xs)}`);
    assert.ok(Math.abs(Math.max(...ys) - 0.05) < 1e-12, `50 mm is 0.05 m; got ${Math.max(...ys)}`);
  });
});

test("mate values move between millimetres and metres, and their keys say which", () => {
  withUnit("mm", () => {
    assert.equal(mateValueField("translationX"), "translationX_mm");
    assert.equal(mateValueField("rotationZ"), "rotationZ_deg");
    assert.ok(Math.abs(mateValueFromUser("translationX", 25) - 0.025) < 1e-12);
    assert.ok(Math.abs(mateValueToUser("translationX", 0.025) - 25) < 1e-12);
    assert.ok(Math.abs(mateValueFromUser("rotationZ", 90) - Math.PI / 2) < 1e-12);
    const relation = buildMateRelation({
      relationType: "SCREW",
      mates: [{ featureId: "M1", dof: "REVOLUTE_Z" as any }],
      distancePerRevolution: 2,
    }) as any;
    const length = relation.feature.parameters.find((parameter: any) => parameter.parameterId === "relationLength");
    assert.equal(length.expression, "2 mm");
  });
});
