/** One user-facing length unit for every tool input and output.
 *
 *  Onshape stores lengths in metres, accepts unit-suffixed expressions
 *  ("25 mm") in feature parameters, and wants plain metres in sketch geometry.
 *  This server converts at its own boundary only: `toMeters` on the way in,
 *  `fromMeters` on the way out, and `unitWord()` inside the expression strings
 *  it hands to Onshape.
 *
 *  `ONSHAPE_LENGTH_UNIT` picks the boundary unit:
 *    mm  — millimetres (default in this fork)
 *    in  — inches (the upstream default; set it to keep old numbers)
 *  Angles stay in degrees either way.
 */

export type LengthUnit = "mm" | "in";

export const MM_PER_INCH = 25.4;

const METRES_PER_UNIT: Record<LengthUnit, number> = { mm: 0.001, in: 0.0254 };
const UNIT_WORDS: Record<LengthUnit, string> = { mm: "mm", in: "in" };
const UNIT_NAMES: Record<LengthUnit, string> = { mm: "millimetres", in: "inches" };
const FS_UNIT_NAMES: Record<LengthUnit, string> = { mm: "millimeter", in: "inch" };
const VOLUME_UNITS: Record<LengthUnit, string> = { mm: "mm3", in: "in3" };

const ALIASES: Record<string, LengthUnit> = {
  mm: "mm",
  millimeter: "mm",
  millimetre: "mm",
  millimeters: "mm",
  millimetres: "mm",
  metric: "mm",
  in: "in",
  inch: "in",
  inches: "in",
  imperial: "in",
};

/** The unit every tool input and output uses.
 *
 *  Read per call rather than cached at import, so a wrapper script or a test can
 *  switch it without reloading modules. */
export function lengthUnit(): LengthUnit {
  const raw = (process.env.ONSHAPE_LENGTH_UNIT ?? "").trim().toLowerCase();
  if (!raw) return "mm";
  const unit = ALIASES[raw];
  if (!unit) throw new Error(`ONSHAPE_LENGTH_UNIT must be mm or in; got '${raw}'.`);
  return unit;
}

/** The unit as it is written next to a number: `mm` or `in`. */
export const unitWord = (): string => UNIT_WORDS[lengthUnit()];

/** The unit spelled out, for prose in tool descriptions. */
export const unitName = (): string => UNIT_NAMES[lengthUnit()];

/** The FeatureScript constant that equals one boundary unit (`inch`,
 *  `millimeter`) — used to divide metres inside evaluated scripts. */
export const fsUnitName = (): string => FS_UNIT_NAMES[lengthUnit()];

/** The unit a volume is reported in: `mm3` or `in3`. */
export const volumeUnit = (): string => VOLUME_UNITS[lengthUnit()];

/** A boundary length in metres — what Onshape's payloads expect. */
export const toMeters = (value: number): number => value * METRES_PER_UNIT[lengthUnit()];

/** A length from Onshape, in the boundary unit. */
export const fromMeters = (value: number): number => value / METRES_PER_UNIT[lengthUnit()];

/** A volume from Onshape, in the boundary unit cubed. */
export const fromCubicMeters = (value: number): number => {
  const metres = METRES_PER_UNIT[lengthUnit()];
  return value / (metres * metres * metres);
};

/** A default length that reads sensibly in both units: 25 mm is 1 in, so the
 *  metric answer is never an awkward fraction of an inch. */
export const unitDefault = (millimetres: number, inches: number): number => (lengthUnit() === "mm" ? millimetres : inches);
