/** Build a feature payload from plain values plus the live feature spec.
 *
 *  `onshape_describe_feature` gives, for one feature type, every parameter with its type, enum
 *  options and default. That is enough to turn `{offsetDistance: 10, moveFaces: ["JHK"]}` into the
 *  BTM parameter objects Onshape expects — which is what makes the 90-odd native features the
 *  server has no dedicated tool for reachable without hand-writing payloads.
 */

import type { FeatureSummary, ParameterSummary } from "../tools/feature-specs.js";
import { unitWord } from "../units.js";

import { featureCall, pBool, pEnum, pQuery, pQuantity } from "./params.js";

type Feature = Record<string, unknown>;

export interface BuildFromSpecInput {
  featureType: string;
  name: string;
  values: Record<string, unknown>;
  spec: FeatureSummary;
}

function pickEnumValue(param: ParameterSummary, value: unknown): string {
  const raw = String(value);
  const match = param.options.find((option) => option.toLowerCase() === raw.toLowerCase());
  if (!match) {
    throw new Error(
      `"${raw}" is not a value of ${param.id}. Options: ${param.options.join(", ") || "(none)"}.`,
    );
  }
  return match;
}

/** Lengths carry the server's length unit, angles degrees — the spec does not distinguish them, so
 *  the parameter name decides. Pass a string to write an expression verbatim ("#thickness",
 *  "25 mm", "1.5 * #pitch"). */
function isAngle(param: ParameterSummary): boolean {
  return /angle|twist|rotation|degree/i.test(param.id);
}

function buildParameter(param: ParameterSummary, value: unknown): Feature {
  switch (param.type) {
    case "enum":
      if (!param.enumName) throw new Error(`${param.id} is an enum without a stored enumName.`);
      return pEnum(param.id, param.enumName, pickEnumValue(param, value));
    case "bool":
      if (typeof value !== "boolean") throw new Error(`${param.id} expects true or false.`);
      return pBool(param.id, value) as Feature;
    case "quantity":
      if (typeof value === "string") return pQuantity(param.id, 0, "", { expression: value }) as Feature;
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`${param.id} expects a number or a string expression.`);
      }
      return pQuantity(param.id, value, isAngle(param) ? "deg" : unitWord(), {}) as Feature;
    case "query": {
      // "all" and "feature:<id>" cover the two selections a caller almost always wants: every
      // solid body, and everything one feature created. Neither resolves from a bare id.
      if (value === "all") {
        return pQuery(param.id, { queryString: "query = qAllModifiableSolidBodies();" }) as Feature;
      }
      // a plane or other construction entity only resolves through a feature-scoped query;
      // a bare feature id in the query slot collapses to nothing
      if (typeof value === "string" && value.startsWith("feature:")) {
        const fid = value.slice(8);
        return pQuery(param.id, { queryString: `query = qCreatedBy(id + "${fid}");` }) as Feature;
      }
      if (typeof value === "string" && value.startsWith("region:")) {
        const fid = value.slice(7);
        return pQuery(param.id, { queryString: `query = qSketchRegion(id + "${fid}");` }) as Feature;
      }
      if (Array.isArray(value)) {
        const ids = value.map(String);
        const features = ids.filter((id) => id.startsWith("feature:")).map((id) => id.slice(8));
        if (features.length && features.length === ids.length) {
          const clauses = features.map((fid) => `qCreatedBy(id + "${fid}")`).join(", ");
          return pQuery(param.id, { queryString: `query = ${clauses};` }) as Feature;
        }
        return pQuery(param.id, { deterministicIds: ids }) as Feature;
      }
      if (value && typeof value === "object" && typeof (value as { query?: unknown }).query === "string") {
        return pQuery(param.id, { queryString: String((value as { query: string }).query) }) as Feature;
      }
      throw new Error(`${param.id} expects an array of ids, "all", or {query: "<FeatureScript>"}.`);
    }
    case "string":
      return { btType: "BTMParameterString-149", value: String(value), parameterId: param.id };
    case "array":
      throw new Error(
        `${param.id} is an array parameter: the spec lists the container but not the item shape, ` +
          `so it needs a hand-written payload. Read a working feature of this type instead.`,
      );
    default:
      throw new Error(`Parameter ${param.id} has type ${param.type}, which this builder does not handle.`);
  }
}

export function buildFeatureFromSpec(input: BuildFromSpecInput): Feature {
  const known = new Map(input.spec.parameters.map((param) => [param.id, param]));
  const unknown = Object.keys(input.values).filter((id) => !known.has(id));
  if (unknown.length) {
    throw new Error(
      `Not a parameter of ${input.featureType}: ${unknown.join(", ")}. ` +
        `Known: ${[...known.keys()].slice(0, 12).join(", ")}…`,
    );
  }
  const parameters = Object.entries(input.values).map(([id, value]) =>
    buildParameter(known.get(id) as ParameterSummary, value),
  );
  return featureCall(input.featureType, input.name, parameters);
}
