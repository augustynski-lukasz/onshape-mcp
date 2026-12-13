# Onshape MCP server

> **Fork notes** (augustynski-lukasz/onshape-mcp): lengths are millimetres by default — see
> [Length unit](#length-unit); set `ONSHAPE_LENGTH_UNIT=in` for upstream behaviour. The fork carries
> **105 tools**, a `specs/` catalogue of every native feature parameter, a `receipts/` library of
> measured procedures, and a verification pass that checks results by measurement instead of status
> codes. See [Why this fork exists](#why-this-fork-exists).

Drive [Onshape](https://www.onshape.com) CAD from an AI assistant. 105 tools for
documents, part studios, sketching, solid features, assemblies, drawings,
measurement and export — and no setup beyond installing it: the first tool call
that needs Onshape opens a browser and asks you to connect.

[![CI](https://github.com/gpambrozio/onshape-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/gpambrozio/onshape-mcp/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@gpambrozio/onshape-mcp)](https://www.npmjs.com/package/@gpambrozio/onshape-mcp)

```
"Make a 60 × 40 × 10 mm bracket with 4 mm mounting holes and 2 mm fillets, then show me a render"
```

The assistant sketches it, extrudes it, fillets the edges, measures the result,
renders it back into the conversation, and exports an STL you can print.

## Why this fork exists

This fork was built to design real parts **conversationally** — describe the part in chat, have the
assistant build it feature by feature, measure it, and iterate until the numbers match the intent.
That workflow fails in a specific way: a CAD API happily accepts a payload, reports success, and
changes nothing. The part looks built, the volume says otherwise.

So the fork is organised around one rule: **a feature is not done until a measurement says so.** Every
procedure in `receipts/` carries a reference run with real numbers — volumes in mm³, body counts,
bounding boxes — and the failure modes were found by hitting them, not by reading documentation. A
typical entry reads "this call returned OK and added no body, the cause was X", and the receipt for a
loft guide exists precisely because the guide was silently ignored for an afternoon.

Two consequences shaped the code:

- **Parameters come from the API, not from guesswork.** `onshape_list_feature_types` and
  `onshape_describe_feature` read the Part Studio's own feature specs, and `onshape_add_spec_feature`
  turns plain `{parameterId: value}` pairs into correct payloads, so the ~90 native features without a
  dedicated tool are reachable without hand-writing BTM objects.
- **Geometry is built from curves, not polylines.** Ellipses, conics, splines and their arcs are
  first-class sketch entities, sketches carry relations (`coincident`, `parallel`, `perpendicular`,
  `tangent`, `pierce`, …), and a filleted rectangle keeps an editable radius per corner instead of an
  `EQUAL` relation that blocks editing one of them.

## What the fork adds over upstream

| Area | Addition |
| --- | --- |
| Units | `ONSHAPE_LENGTH_UNIT` (millimetres by default), angles in degrees |
| Sketch entities | ellipse and elliptical arc, conic, interpolated spline, Bézier/B-spline, point |
| Sketch relations | `coincident`, `parallel`, `perpendicular`, `horizontal`, `vertical`, `tangent`, `pierce` |
| Rectangles | rounded corners in the form the UI stores them (`visualSharp` point, trimmed lines, tangent relations), a `RADIUS` per corner with no `EQUAL`, dimensions between opposite sides, origin anchoring |
| Circles | centre or three-point construction, radius/diameter dimension, origin pin |
| Features | native helix, sweep with twist (turns/angle/pitch) and profile control, loft with guide curves and end conditions, split, wrap, fill, boundary surface, construction planes of every type, intersection curve, delete bodies |
| Discovery | `onshape_list_feature_types`, `onshape_describe_feature`, `onshape_add_spec_feature` |
| Knowledge | `specs/` (97 parameter tables generated from the API), `receipts/` (measured procedures), `docs/recipe-candidates.md` (researched, not yet verified) |
| Verification | `scripts/verify-tools.py` — builds the smallest model that exercises a tool and reports PASS/FAIL from the measurement, not from the status code |

## Installing the fork

The published package is upstream's. To use this fork, clone it and point your client at `run.sh`:

```json
{
  "mcpServers": {
    "onshape": {
      "command": "/path/to/onshape-mcp/run.sh",
      "env": { "ONSHAPE_LENGTH_UNIT": "mm" }
    }
  }
}
```

Credentials live in the environment (`ONSHAPE_ACCESS_KEY` / `ONSHAPE_SECRET_KEY`) or in the
credential store the first-run sign-in fills; nothing is written to the repository.

## Install

**Claude Code**

```bash
claude mcp add onshape -- npx -y @gpambrozio/onshape-mcp
```

**Claude Desktop** — download `onshape-mcp-<version>.mcpb` from the
[latest release](https://github.com/gpambrozio/onshape-mcp/releases/latest) and
double-click it. Nothing else to install.

**Cursor, VS Code, Windsurf, Zed and other MCP clients** — add the server to the
client's MCP config:

```json
{
  "mcpServers": {
    "onshape": {
      "command": "npx",
      "args": ["-y", "@gpambrozio/onshape-mcp"]
    }
  }
}
```

The file differs per client: `~/.cursor/mcp.json` (Cursor), `.vscode/mcp.json`
(VS Code), `~/.codeium/windsurf/mcp_config.json` (Windsurf), `~/.config/zed/settings.json`
under `context_servers` (Zed).

Node 20 or newer is required. `npx` fetches the package on first run.

## Signing in

Nothing to configure. The first tool call that needs Onshape starts a sign-in
and asks your client to show you the link; clients that support MCP's URL
elicitation render it as a prompt, and the rest get the URL in the reply. The
page that opens links straight to the key page for your Onshape stack and takes
the pasted pair; tick **Read**, **Write** and **Delete** when you create the key
so every tool here works. Keys are verified against Onshape, then stored in your
OS keychain.

Your credentials never pass through the assistant, the model or this project's
authors — the exchange happens between your browser and a server bound to
`127.0.0.1` in this process, which is exactly why MCP has URL elicitation.

Other ways in, if you prefer:

- **`onshape_login`** — start the same flow deliberately.
- **`onshape_set_api_key`** — paste a key pair you already have.
- **OAuth 2.0** — `onshape_login` with `method: "oauth"`, for an app you
  registered at the [Onshape developer portal](https://cad.onshape.com/appstore/dev-portal)
  with redirect URL `http://localhost:8471/oauth/callback`. Tokens refresh
  automatically.
- **Environment variables** — set `ONSHAPE_ACCESS_KEY` and `ONSHAPE_SECRET_KEY`
  for unattended installs, and `ONSHAPE_MCP_AUTO_LOGIN=0` to stop the server
  ever opening a browser.

An existing [`onshape-cli`](https://github.com/am-will/onshape-cli) credential at
`~/.onshape/credentials.json` is picked up automatically.

`onshape_auth_status` shows what is in use (redacted); `onshape_logout` forgets it.

## Tools

| Area | Tools |
| --- | --- |
| Sign-in | `login`, `login_status`, `set_api_key`, `auth_status`, `logout` |
| Documents | `list_documents`, `search_documents`, `get_document`, `get_document_summary`, `create_document`, `update_document`, `delete_document`, `get_workspaces`, `get_elements`, `find_part_studios`, `list_versions`, `create_version`, `delete_element` |
| Part studios | `create_part_studio`, `get_features`, `get_feature_specs`, `get_sketch_info`, `get_body_details`, `get_parts`, `mass_properties`, `measure`, `clearance`, `validate_part_studio`, `add_feature`, `update_feature`, `delete_feature`, `rollback`, `eval_featurescript` |
| Sketching | `sketch_rectangle`, `sketch_circle`, `sketch_line`, `sketch_circle_axis`, `create_sketch`, `sketch_candy_cane_path` |
| Solids | `extrude`, `hole`, `thicken`, `revolve`, `sweep`, `fillet`, `chamfer`, `shell`, `draft`, `boolean`, `boolean_union`, `mirror`, `linear_pattern`, `circular_pattern`, `offset_plane` |
| Geometry | `get_edges`, `find_circular_edges`, `find_edges_by_feature` |
| Variables | `get_variables`, `set_variable`, `get_configuration`, `encode_configuration` |
| Export | `export_stl`, `export`, `shaded_view`, `get_thumbnail`, `thumbnail_info` |
| Assemblies | `create_assembly`, `get_assembly`, `insert_instance`, `delete_instance`, `transform_instance`, `get_assembly_features`, `assembly_mate_connector`, `assembly_mate`, `assembly_relation`, `assembly_group`, `assembly_add_feature`, `update_assembly_feature`, `delete_assembly_feature`, `get_mate_values`, `set_mate_values`, `get_bom`, `assembly_mass_properties` |
| Drawings | `create_drawing`, `get_drawing_views`, `export_drawing` |
| Feature studios | `create_feature_studio`, `get_feature_studio`, `set_feature_studio`, `get_feature_studio_specs` |
| Metadata | `get_metadata`, `set_metadata` |
| Escape hatch | `request` |

All names are prefixed `onshape_`, and every tool returns `{"ok": true, "result": …}`
or `{"ok": false, "error": …, "detail": …}`.

Worth knowing:

- **`create_sketch` draws curves, not just polylines.** Entities: `line`, `circle`,
  `rectangle`, `arc`, `ellipse` (and elliptical arc via `start_angle`/`end_angle`,
  with `rotation` and `minor_radius`), `conic` (three points plus `rho`: below 0.5
  elliptic, 0.5 parabolic, above 0.5 hyperbolic), `bezier` and `bspline`
  (control points, optional `degree`/`knots`), `point`, and `spline` (interpolated
  through points). Each maps to its Onshape primitive — `BTCurveGeometryEllipse-1189`,
  `-Conic-2284`, `-ControlPointSpline-2197` with `isBezier`, `-Spline-118`,
  `BTMSketchPoint-158` — so a loft sees one edge per curve instead of a fan of
  segments. All of them were verified by extruding the profile into a single body.
- **`create_sketch` also takes geometric relations.** Pass
  `constraints: [{type: "coincident", first: "e0.end", second: "e1.start"}]`
  (`coincident`, `parallel`, `perpendicular`, `horizontal`, `vertical`). Curves that
  merely share coordinates stay separate points, so a profile assembled from two
  curves needs the coincidence or nothing can be extruded from it.
- **Interpolated splines are the exception.** The entity is accepted and stored with
  every field Onshape itself writes (`internalIds`, `geometryIsPeriodic`,
  `.N.hasInternalHandle`, `splinePointCount`, …), but the sketch comes back
  OVERDEFINED and forms no region, so nothing can be extruded or lofted from it. The
  missing piece is the handle/derivative values the UI computes. Use `bezier`,
  `bspline`, `conic` or arcs instead — those work.
- **Sketches come dimensioned.** A rectangle sketch is posted with its width and
  height as driving dimensions plus the relations that keep it a rectangle
  (horizontal, vertical, perpendicular, parallel, coincident), so editing a
  dimension moves the geometry instead of leaving lines free — `width_variable`
  / `height_variable` drive a side from the variable table. A circle sketch gets
  a driving **diameter** (`diameter_variable` for the variable table). Both take
  `undimensioned: true` for the bare upstream geometry. Circle dimensions must be
  DIAMETER: a RADIUS constraint on this single-curve representation comes back
  OVERDEFINED with featureStatus WARNING, while DIAMETER lands OK (measured).
- **Units are millimetres and degrees** throughout in this fork
  (`ONSHAPE_LENGTH_UNIT=mm`, the default; set `in` for the upstream inch
  behaviour). STL exports stay millimetres by default because that is what
  slicers assume. Every length result also carries a `units` field, and the
  clearance tool reports both `*_mm` and `*_in` regardless of the mode.
- **Feature tools validate by default.** Onshape answers `200` for a feature
  that fails to regenerate, so each tool re-reads the feature state and fails
  loudly instead. `update_feature` also fails when the edit puts another
  feature into ERROR; errors that were already there before the edit are listed
  in `validation.preexistingErrors` instead. Pass `validate: false` to skip it.
- **Assemblies:** `assembly_mate` joins Part Studio mate connectors directly
  (`{path: [instance id], connector: "FabC_0.mcPinion"}`, as `get_assembly`
  lists them), `insert_instance` takes `fixed: true` to ground an instance, and
  `assembly_relation` couples mates as gear, rack and pinion, screw or linear.
  `set_mate_values` drives mates in inches and degrees and fails when Onshape
  ignores a value, which it does for mates with limits enabled.
- **Part Studio writes acknowledge applied changes.** Creation replies include
  `creationApplied: true`; updates include `updateApplied: true` after the POST
  completes. Validation errors do not undo the change: inspect the model before
  retrying. A failed POST does not establish whether the server applied a change.
  Large replies retain the feature ID and validation outcome inline, with the
  full response in `saved_to`. If that file cannot be saved, `responseStorageError`
  reports the storage problem without changing the write/validation outcome.
  `validate: false` is reported as `validationSkipped: true`.
- **Renders come back as images.** `shaded_view` and `get_thumbnail` return the
  PNG inline as well as writing it, so the model can see the part.
- **Big reads spill to disk.** Anything over `ONSHAPE_MCP_MAX_RESPONSE_BYTES`
  (default 200 kB) is written to a file and summarised, keeping a feature tree
  from swallowing the context window.
- `onshape_request` reaches any REST endpoint the dedicated tools miss.

## Configuration

Every setting is optional.

| Variable | Effect |
| --- | --- |
| `ONSHAPE_ACCESS_KEY`, `ONSHAPE_SECRET_KEY` | Use this key pair instead of signing in |
| `ONSHAPE_BASE_URL` | Onshape API host (default `https://cad.onshape.com`) |
| `ONSHAPE_OAUTH_CLIENT_ID`, `ONSHAPE_OAUTH_CLIENT_SECRET` | OAuth app to sign in with, instead of an API key |
| `ONSHAPE_MCP_AUTO_LOGIN` | `0` stops tool calls from starting a browser sign-in |
| `ONSHAPE_MCP_NO_BROWSER` | `1` never launches a browser; the URL is reported instead |
| `ONSHAPE_MCP_SIGNIN_WAIT_MS` | How long a call waits for sign-in (default 120000) |
| `ONSHAPE_DOC`, `ONSHAPE_WS`, `ONSHAPE_ELEM` | Default target; these arguments become optional when set |
| `ONSHAPE_MCP_OUTPUT_DIR` | Where relative export paths land (default: working directory) |
| `ONSHAPE_LENGTH_UNIT` | `mm` (default here) or `in`: the unit every length input and output uses. Angles stay degrees |
| `ONSHAPE_MCP_MAX_RESPONSE_BYTES` | Response size before spilling to a file (default 200000) |
| `ONSHAPE_MCP_CONFIG` | Credential file path (default `~/.onshape-mcp/credentials.json`) |
| `ONSHAPE_TIMEOUT_MS` | Per-request timeout (default 120000) |

### Length unit

Lengths are millimetres by default. One environment variable switches the whole
server between the two boundary units:

```bash
ONSHAPE_LENGTH_UNIT=mm npx -y @gpambrozio/onshape-mcp   # default: metric
ONSHAPE_LENGTH_UNIT=in npx -y @gpambrozio/onshape-mcp   # upstream inch behaviour
```

In metric mode every length argument is millimetres (a 60 mm bracket is
`width: 60`), feature expressions go to Onshape as `"25 mm"`, sketch
coordinates are converted to metres, and results come back in millimetres and
mm³. Defaults that used to be round inches are round millimetres instead: a
fillet radius defaults to 2.5 mm, a shell wall to 3 mm, a plane offset to 25 mm.
Angles are degrees in both modes.

Secrets go to the OS keychain (service `onshape-mcp`) when one is available, and
the config file then holds only non-secret metadata. Without a keychain the file
holds the secret and is written `0600` inside a `0700` directory.

## Onshape account limits

These come from Onshape, not from this server:

- **Free accounts can only create public documents** — pass `public: true` to
  `onshape_create_document`.
- **Deleting needs a key with delete permission.** Without it Onshape answers
  `403 Invalid API key state`; re-create the key at
  [cad.onshape.com/user/developer/apiKeys](https://cad.onshape.com/user/developer/apiKeys)
  with Delete ticked.
- **An instance can only be fixed when it is inserted.** There is no public
  call to fix or unfix one later; insert it again with `fixed` and delete the
  old one.
- **Mate values need API version 10.** Older versions accept a write and ignore
  it; `get_mate_values` and `set_mate_values` use v10.
- **The variable-table endpoint 404s on some accounts.** `onshape_set_variable`
  and `onshape_get_variables` fall back to `assignVariable` features, which work
  everywhere; `result.route` / `result.source` says which path was taken. Setting
  a name that already has a Variable feature rewrites that feature in place.
- **Rate limits are per endpoint, and the feature endpoints are the tight ones.**
  Three separate counters are in play: the annual allocation for the account
  (2 500 calls on Free, reported by the metadata MCP's `get_api_usage`), a
  per-endpoint request window, and the read/write split inside `/features`.
  Measured on a Free account: `GET /features` allows roughly **100 calls per
  window** (the window is about a day, and `Retry-After` said 69 905 s), while a
  whole propeller build — dozens of `POST /features` — went through without a
  single 429. `X-Rate-Limit-Remaining` on every response says how much of the
  current endpoint's budget is left, and a 429 carries `Retry-After`. Practical
  rule: build freely, and spend reads (`validate: true`, `get_features`) as if
  you had a hundred a day — a `429` was retried by the server under the hood and
  looked like a hang. Note that 4xx responses do not consume the annual quota.

## Receipts, specs and verification

Three directories carry what the code learned:

- **[`receipts/`](receipts/)** — procedures for specific jobs, written for an agent to execute:
  sketch encodings, fillet radii that stay editable, pinning a sketch against the origin, lofts with
  guide curves and end conditions, sweep twist, helix springs, enclosures, splitting bodies, reading
  feature parameters, diagnosing silent no-ops. Each is English, imperative, and ends with a
  **reference run**: volumes in mm³, body counts, bounding boxes. A recipe without a measurement is
  not accepted, and the ones that are still unproven say so at the top.
- **[`specs/`](specs/)** — one parameter table per native Part Studio feature (97 of them), generated
  from the API: `parameterId`, type, `enumName`, default, allowed values, and whether the parameter is
  conditional. Read the table before hand-writing a payload.
- **[`docs/recipe-candidates.md`](docs/recipe-candidates.md)** — researched techniques that are not
  yet recipes: variable-section sweeps, airfoil generators, construction-plane tricks, model
  organisation with Variable Studios.

`scripts/verify-tools.py` runs one verification pass over the tools that have payload tests but no
measured run: it builds the smallest model that exercises each tool and reports PASS/FAIL from the
measurement, not from the returned status. The latest run is in
[`docs/verification-report.md`](docs/verification-report.md) — 4 of 7 checks pass, and the three
failures are documented with what has already been ruled out.

Start at [`receipts/README.md`](receipts/README.md); the format is in
[`receipts/_TEMPLATE.md`](receipts/_TEMPLATE.md).

## Development

```bash
npm install
npm run check     # type-check
npm test          # unit tests, no network and no browser
npm run build
npm run bundle    # build the Claude Desktop .mcpb

node scripts/smoke.mjs           # live read-only check against your account
node scripts/smoke.mjs --write   # also builds a throwaway part
node scripts/smoke.mjs --assembly <doc>   # rack and pinion assembly in a scratch document
```

Layout: `src/auth` (credential store, keychain, login flows, OAuth, elicitation),
`src/api` (REST wrappers), `src/builders` (Onshape BTM feature payloads),
`src/tools` (the MCP surface), `src/server.ts` (registration and the auth gate).

Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Security reports:
[SECURITY.md](SECURITY.md).

## Licence

MIT. Portions derived from [`onshape-cli`](https://github.com/am-will/onshape-cli)
— see [NOTICE](NOTICE).

Not affiliated with, endorsed by, or supported by Onshape or PTC. "Onshape" is a
trademark of PTC Inc.

## Support

If this fork saved you an afternoon, you can buy me a coffee — it buys the API calls that keep the
receipts and specs honest.

<a href="https://buymeacoffee.com/augustynskh"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 60px !important;width: 217px !important;" ></a>

<https://buymeacoffee.com/augustynskh>
