# `hole`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `isV2` | bool | `` | True |  | Feature version |
| `holeVersion` | enum | `HoleVersion` | V3 | LEGACY, V3 | Hole version |
| `initEntities` | query | `` |  |  | Initial Entities |
| `featureName` | String-175 | `` |  |  | Feature Name Template |
| `threadStandard` | enum | `ThreadStandard` | UNSET | UNSET, ANSI, ISO | Thread standard |
| `hasClearance` | bool | `` | False |  | Has clearance |
| `locationSignatures` | quantity | `` | 0 |  | Location signatures |
| `unitsSystem` | enum | `UnitsSystem` | INCH | INCH, METRIC | Units; conditional |
| `styleV2` | enum | `HoleStyle` | SIMPLE | SIMPLE, C_BORE, C_SINK | Style; conditional |
| `style` | enum | `HoleStyle` | SIMPLE | SIMPLE, C_BORE, C_SINK | Style; conditional |
| `locations` | query | `` |  |  | Sketch points to place holes |
| `scope` | query | `` |  |  | Merge scope |
| `ansiHoleTableEx` | LookupTablePath-761 | `` | {'size': '1/4 (0.25)', 'holeType': 'Drilled'} |  | Standard; conditional |
| `ansiHoleTable` | LookupTablePath-761 | `` | {'size': '1/4 (0.25)', 'holeType': 'Drilled'} |  | Standard; conditional |
| `isoHoleTableEx` | LookupTablePath-761 | `` | {'size': '5', 'holeType': 'Drilled'} |  | Standard; conditional |
| `isoHoleTable` | LookupTablePath-761 | `` | {'size': '5', 'holeType': 'Drilled'} |  | Standard; conditional |
| `showThreadClassV2` | bool | `` | False |  | Thread class; conditional |
| `ansiThreadClassV2` | LookupTablePath-761 | `` | {'class': '2B'} |  | Thread class; conditional |
| `isoThreadClassV2` | LookupTablePath-761 | `` | {'class': '6H'} |  | Thread class; conditional |
| `showTappedDepth` | bool | `` | False |  | Tapped details |
| `holeDiameterV3` | quantity | `` | 0.005 |  | Diameter; conditional |
| `tapDrillDiameterV3` | quantity | `` | 0.005 |  | Tap drill diameter; conditional |
| `holeDiameterV2` | quantity | `` | 0.005 |  | Diameter; conditional |
| `holeDiameterV2Precision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `holeDiameterV2ToleranceType` | enum | `ToleranceTypeExtended` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX, FIT, FIT_WITH_TOLERANCE, FIT_TOLERANCE_ONLY | Tolerance type; conditional |
| `holeDiameterV2ToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `holeDiameterV2ToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDiameterV2ToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDiameterV2ToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDiameterV2ToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDiameterV2FitToleranceTable` | LookupTablePath-761 | `` | {'fit': 'User defined', 'standard': 'ISO', 'shaftClass': 'None', 'holeClass': 'A9'} |  | Fit type; conditional |
| `holeDiameterV2holeClassToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDiameterV2holeClassToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `tapDrillDiameterV2` | quantity | `` | 0.005 |  | Tap drill diameter; conditional |
| `tapDrillDiameterV2Precision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `tapDrillDiameterV2ToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `tapDrillDiameterV2ToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `tapDrillDiameterV2ToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `tapDrillDiameterV2ToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `tapDrillDiameterV2ToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `tapDrillDiameterV2ToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `startStyle` | enum | `HoleStartStyle` | PART | PART, SKETCH, PLANE | Start plane |
| `startBoundEntity` | query | `` |  |  | Hole start plane or mate connector; conditional |
| `endStyleV2` | enum | `HoleEndStyleV2` | BLIND | BLIND, UP_TO_NEXT, UP_TO_ENTITY, THROUGH | Termination; conditional |
| `endStyle` | enum | `HoleEndStyle` | BLIND | BLIND, BLIND_IN_LAST, UP_TO_NEXT, UP_TO_ENTITY, THROUGH | Termination; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction |
| `endBoundEntity` | query | `` |  |  | Up to entity or mate connector; conditional |
| `offset` | bool | `` | False |  | Offset from tip; conditional |
| `offsetDistance` | quantity | `` | 0.005 |  | Offset from tip; conditional |
| `oppositeOffsetDirection` | bool | `` | False |  | Opposite direction; conditional |
| `standardTappedOrClearance` | LookupTablePath-761 | `` | {'standard': 'Custom'} |  | Standard; conditional |
| `standardBlindInLast` | LookupTablePath-761 | `` | {'standard': 'Custom'} |  | Standard; conditional |
| `showThreadClass` | bool | `` | False |  | Thread class; conditional |
| `ansiThreadClass` | LookupTablePath-761 | `` | {'class': '2B'} |  | Thread class; conditional |
| `isoThreadClass` | LookupTablePath-761 | `` | {'class': '6H'} |  | Thread class; conditional |
| `holeDiameter` | quantity | `` | 0.005 |  | Diameter; conditional |
| `holeDiameterPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `holeDiameterToleranceType` | enum | `ToleranceTypeExtended` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX, FIT, FIT_WITH_TOLERANCE, FIT_TOLERANCE_ONLY | Tolerance type; conditional |
| `holeDiameterToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `holeDiameterToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDiameterToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDiameterToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDiameterToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDiameterFitToleranceTable` | LookupTablePath-761 | `` | {'fit': 'User defined', 'standard': 'ISO', 'shaftClass': 'None', 'holeClass': 'A9'} |  | Fit type; conditional |
| `holeDiameterholeClassToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDiameterholeClassToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `cBoreDiameterV3` | quantity | `` | 0.01 |  | Counterbore diameter; conditional |
| `cBoreDepthV3` | quantity | `` | 0.005 |  | Counterbore depth; conditional |
| `cBoreDiameter` | quantity | `` | 0.01 |  | Counterbore diameter; conditional |
| `cBoreDiameterPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `cBoreDiameterToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `cBoreDiameterToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `cBoreDiameterToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `cBoreDiameterToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `cBoreDiameterToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `cBoreDiameterToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `cBoreDepth` | quantity | `` | 0.005 |  | Counterbore depth; conditional |
| `cBoreDepthPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `cBoreDepthToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `cBoreDepthToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `cBoreDepthToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `cBoreDepthToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `cBoreDepthToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `cBoreDepthToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `cSinkDiameterV3` | quantity | `` | 0.01 |  | Countersink diameter; conditional |
| `cSinkAngleV3` | quantity | `` | 90 |  | Countersink angle; conditional |
| `cSinkDiameter` | quantity | `` | 0.01 |  | Countersink diameter; conditional |
| `cSinkDiameterPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `cSinkDiameterToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `cSinkDiameterToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `cSinkDiameterToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `cSinkDiameterToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `cSinkDiameterToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `cSinkDiameterToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `cSinkAngle` | quantity | `` | 90 |  | Countersink angle; conditional |
| `cSinkAnglePrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `cSinkAngleToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `cSinkAngleToleranceBoundSymmetrical` | quantity | `` | 1 |  | Deviation; conditional |
| `cSinkAngleToleranceBoundDeviationUpper` | quantity | `` | 1 |  | Upper; conditional |
| `cSinkAngleToleranceBoundDeviationLower` | quantity | `` | -1 |  | Lower; conditional |
| `cSinkAngleToleranceBoundLimitsUpper` | quantity | `` | 1 |  | Upper; conditional |
| `cSinkAngleToleranceBoundLimitsLower` | quantity | `` | -1 |  | Lower; conditional |
| `tapDrillDiameter` | quantity | `` | 0.005 |  | Tap drill diameter; conditional |
| `tapDrillDiameterPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `tapDrillDiameterToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `tapDrillDiameterToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `tapDrillDiameterToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `tapDrillDiameterToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `tapDrillDiameterToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `tapDrillDiameterToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `majorDiameter` | quantity | `` | 0.005 |  | Tap major diameter; conditional |
| `isMultiple` | bool | `` | False |  | Multiple |
| `holeDepthMultiple` | String-175 | `` | Multiple |  | Depth; conditional |
| `holeDepthMultiplePrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `holeDepthMultipleToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `holeDepthMultipleToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `holeDepthMultipleToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDepthMultipleToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDepthMultipleToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDepthMultipleToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDepthComputedV3` | quantity | `` | 0.012 |  | Depth; conditional |
| `holeDepthComputed` | quantity | `` | 0.012 |  | Depth; conditional |
| `holeDepthComputedPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `holeDepthComputedToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `holeDepthComputedToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `holeDepthComputedToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDepthComputedToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDepthComputedToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDepthComputedToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDepthV3` | quantity | `` | 0.012 |  | Depth; conditional |
| `holeDepth` | quantity | `` | 0.012 |  | Depth; conditional |
| `holeDepthPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `holeDepthToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `holeDepthToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `holeDepthToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDepthToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `holeDepthToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `holeDepthToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `tipAngleStyle` | enum | `TipAngleStyle` | DEGREE118 | DEGREE118, DEGREE135, FLAT, CUSTOM | Tip angle style; conditional |
| `tipAngleV3` | quantity | `` | 118 |  | Tip angle; conditional |
| `tipAngle` | quantity | `` | 118 |  | Tip angle; conditional |
| `tipAnglePrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `tipAngleToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `tipAngleToleranceBoundSymmetrical` | quantity | `` | 1 |  | Deviation; conditional |
| `tipAngleToleranceBoundDeviationUpper` | quantity | `` | 1 |  | Upper; conditional |
| `tipAngleToleranceBoundDeviationLower` | quantity | `` | -1 |  | Lower; conditional |
| `tipAngleToleranceBoundLimitsUpper` | quantity | `` | 1 |  | Upper; conditional |
| `tipAngleToleranceBoundLimitsLower` | quantity | `` | -1 |  | Lower; conditional |
| `isTappedThrough` | bool | `` | True |  | Tap through all; conditional |
| `tappedDepthV3` | quantity | `` | 0.012 |  | Tapped depth; conditional |
| `tappedDepth` | quantity | `` | 0.012 |  | Tapped depth; conditional |
| `tappedDepthPrecision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision; conditional |
| `tappedDepthToleranceType` | enum | `ToleranceType` | NONE | NONE, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX | Tolerance type; conditional |
| `tappedDepthToleranceBoundSymmetrical` | quantity | `` | 0.1 |  | Deviation; conditional |
| `tappedDepthToleranceBoundDeviationUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `tappedDepthToleranceBoundDeviationLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `tappedDepthToleranceBoundLimitsUpper` | quantity | `` | 0.1 |  | Upper; conditional |
| `tappedDepthToleranceBoundLimitsLower` | quantity | `` | -0.1 |  | Lower; conditional |
| `tappedAngle` | quantity | `` | 1.789911 |  | Tapped angle; conditional |
| `tapClearance` | quantity | `` | 3 |  | Tap clearance (number of thread pitch lengths); conditional |
| `toleranceMatching` | quantity | `` | 0 |  | Tolerance matching |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
