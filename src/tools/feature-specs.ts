/** Reduce the Part Studio `featurespecs` blob to what a caller needs to build a payload.
 *
 *  The endpoint answers with every native feature type and a full description of each parameter —
 *  tens of megabytes. Nothing here touches the network, so it is easy to test: find the
 *  `featureSpecs` array wherever the response nests it, pick one type, and flatten its parameters
 *  into `{id, type, default, options, conditional}`.
 */

export interface ParameterSummary {
  id: string;
  type: string;
  /** The enum's stored name, needed in the payload: `sweep.twistType` is `SweepTwistType`,
   *  `loft.startCondition` is `LoftEndDerivativeType`. */
  enumName: string;
  default: string;
  options: string[];
  required: boolean;
  conditional: boolean;
  name: string;
}

export interface FeatureSummary {
  featureType: string;
  name: string;
  parameters: ParameterSummary[];
}

const KIND: Record<string, string> = {
  "BTParameterSpecEnum-171": "enum",
  "BTParameterSpecBoolean-170": "bool",
  "BTParameterSpecQuantity-173": "quantity",
  "BTParameterSpecQuery-174": "query",
  "BTParameterSpecArray-198": "array",
  "BTParameterSpecString-172": "string",
  "BTParameterSpecExpression-184": "expression",
  "BTParameterSpecVariable-180": "variable",
};

function findFeatureSpecs(node: unknown, depth = 0): unknown[] | undefined {
  if (depth > 6 || node === null || typeof node !== "object") return undefined;
  const record = node as Record<string, unknown>;
  if (Array.isArray(record.featureSpecs)) return record.featureSpecs as unknown[];
  for (const value of Object.values(record)) {
    const found = findFeatureSpecs(value, depth + 1);
    if (found) return found;
  }
  return undefined;
}

export function listFeatureTypes(specs: unknown): string[] {
  const array = findFeatureSpecs(specs) ?? [];
  return array
    .map((entry) => String((entry as Record<string, unknown>).featureType ?? ""))
    .filter(Boolean)
    .sort();
}

function defaultValueOf(param: Record<string, unknown>): string {
  const value = param.defaultValue;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (record.value !== undefined) return String(record.value);
    if (record.expression !== undefined) return String(record.expression);
    return "";
  }
  return value === undefined || value === null ? "" : String(value);
}

export function describeFeature(specs: unknown, featureType: string): FeatureSummary | undefined {
  const array = findFeatureSpecs(specs) ?? [];
  const spec = array.find(
    (entry) => String((entry as Record<string, unknown>).featureType ?? "") === featureType,
  ) as Record<string, unknown> | undefined;
  if (!spec) return undefined;
  const parameters = ((spec.parameters as unknown[]) ?? []).map((raw) => {
    const param = raw as Record<string, unknown>;
    return {
      id: String(param.parameterId ?? ""),
      type: KIND[String(param.btType ?? "")] ?? String(param.btType ?? "").replace("BTParameterSpec", ""),
      enumName: String(param.enumName ?? ""),
      default: defaultValueOf(param),
      options: ((param.options as unknown[]) ?? []).map(String),
      required: Boolean(param.required),
      conditional: Boolean(param.visibilityCondition),
      name: String(param.parameterName ?? ""),
    };
  });
  return { featureType, name: String(spec.name ?? spec.featureName ?? ""), parameters };
}
