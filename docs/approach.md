# Code → Figma Component Mapper: Technical Approach (v1, 2026-12-24)

## 1. Hard constraints and how we handle them

| # | Constraint | Handling |
|---|---|---|
| C1 | The plugin can only read and write the **open file**. | **Primary mode: run the plugin inside the DS library file.** Other files are read-only, through published keys or REST. |
| C2 | No Plugin API lists another file's components. `teamLibrary` covers variables only and needs the `"teamlibrary"` permission, and libraries must be enabled by hand. | Configured files are listed with REST `GET /v1/files/:key/component_sets` + `/components` (published only, Tier 3). Unpublished components come from `/nodes` (Tier 1, cached). "Harvest" mode indexes a library file the plugin is running in at no REST cost. |
| C3 | Library variables are read-only in consumer files. | "Apply" works only in the owning file. Everywhere else we export a **ChangeSet JSON** and the user re-runs the plugin in the source file to apply it. On Enterprise, we can write overrides into an extended collection. |
| C4 | Mode caps per collection: Pro 10, Org 20, Enterprise unlimited via extended collections, Starter 1. | Read `modes.length` before calling `addMode`, and catch the "Limited to N modes" error. 5 brands × platform × theme exceeds the cap, so we recommend separate **Brand / Platform / Theme** collections, or on Enterprise one extended collection per brand. |
| C5 | The REST Variables API is Enterprise-only (full seat). | Enterprise: REST GET `/local` plus POST. Other plans: `teamLibrary` plus `importVariableByKeyAsync` to read, and the Plugin API in the owning file to write. Show the actual 403 reason (plan, seat or scope). |
| C6 | REST rate limits: about 20 Tier-1 calls a **month** on Starter files or View/Collab seats. PATs expire after at most 90 days. | Cache keyed by file `version`, batch ids, honour `Retry-After`. Warn on Starter files and View/Collab seats. Re-auth screen on 403. Offer "forget token" and a session-only option. |
| C7 | Folder access is undocumented. `showDirectoryPicker` is blocked. | **Day-1 spike** on `<input webkitdirectory>`. Fallbacks: drop a .zip (unzipped with fflate) or import an index JSON from a companion CLI. |
| C8 | UI iframe has a null origin and CORS applies. Main-thread `fetch` exists but the docs contradict each other. | Network calls go from the iframe. `allowedDomains` lists `api.figma.com` plus an optional LLM proxy. Spike CORS for `X-Figma-Token`. |
| C9 | postMessage cannot carry Blob or ArrayBuffer. clientStorage is 5 MB and not secure. | Send PNGs as Uint8Array. Store the parsed index, not source files. Large indexes go to exportable JSON or pluginData. |
| C10 | Code cannot be rendered natively in Figma. Mobile code has no browser runtime. | Web: synthesized HTML/CSS. Mobile: a spec-to-frame approximation, with an optional snapshot PNG overlay (swift-snapshot-testing, Paparazzi, Roborazzi). |
| C11 | Composed color values cannot be written. Color profile can be sRGB or P3. | Detect and skip composed colors. Convert using `documentColorProfile`, and preserve P3 for iOS colorsets. |

## 2. Architecture

- **Main thread (`code.ts`)** handles all Figma scene and variable access:
  - harvesting components and variables
  - importing by key
  - reading `boundVariables`, `resolveForConsumer` and `valuesByModeForCollectionAsync`
  - scratch instance → `setExplicitVariableModeForCollection(collection, modeId)` → `exportAsync` PNG
  - applying the ChangeSet inside a `commitUndo` checkpoint
  - building the report frame
- **UI iframe (React + Tailwind v4, Vite single file)** handles:
  - folder intake
  - REST client
  - render panes, diff and the mapping editor
  - a **Web Worker** for parsing:
    - web: @babel/parser + postcss
    - Android XML: DOMParser
    - Swift/Kotlin: tree-sitter WASM (about 7 MB for both). Grammars are lazy-loaded from an allowlisted CDN or self-built, and the ABI must be pinned.
- **Companion CLI (optional, Phase 2+)**: runs in CI, parses the repo, and emits `component-index.json`. It sidesteps folder access and grammar size, and keeps the index current.
- **LLM (opt-in, through the team's proxy)**: groups variants, fills `unknown` gaps and writes report prose. The AST is the source of truth, and any value we cannot trace to source is rejected.
- **Message bridge**: typed `post({type, ...})` and `onMessage` handlers that return a cleanup function.

## 3. End-to-end flow (screens for the big-screen UI, roughly 1200×800 with a resize handle)

1. **Setup / Capabilities**: detects the plan tier (probing `addMode` and `extend`), `teamlibrary` access, and whether this file is a library. Asks for the PAT (scopes shown) and shows mode-cap and rate-limit warnings.
2. **Code Source**: pick a folder, drop a zip, or import the CLI index. Shows a platform tabs tree (iOS, Android, Web), parse progress, the token tables found, and parse errors.
3. **Figma Libraries**: add file URLs and label each one, for example "Core components" or "Tokens". Lists collections and modes per file, with publish status, last-indexed version and a "Refresh library data" button.
4. **Component Picker**: code components on the left, Figma component sets on the right, with auto-suggested pairs and confidence scores. The user confirms pairs and maps variants (code enum/prop ↔ Figma variant property).
5. **Mode Target**: choose the collection(s) and mode, for example Brand B · iOS · Dark, or "+ new mode" (cap-checked). Shows a brand × platform × theme matrix of which modes exist.
6. **Compare**: three panes: code render, Figma render in the selected mode, and an overlay or pixel diff. Includes a variant and state switcher.
7. **Mapping Table**: one row per property (fill, stroke, radius, padding, gap, type styles, size, opacity, shadow, per state). Columns: code value + token ref, current Figma binding and its value in the mode, ΔE or Δpx, status, recommendation, and an editable action.
8. **Review & Output**: a summary of reuse, set-value, new-variable, rebind and conflict rows. Actions:
   - **Apply** (only in the owning file, or into an Enterprise extension)
   - **Place report frame** on the canvas
   - **Export ChangeSet JSON / Markdown**

## 4. Data model (abridged)

```ts
ComponentSpec {
  id; name; platform: 'ios'|'android'|'web'; sourceFiles: string[];
  variants: { prop: string; values: string[] }[];
  states: ('default'|'pressed'|'hover'|'focused'|'disabled'|'selected')[];
  layers: SpecLayer[];                          // root plus named children
}
SpecLayer { role; props: SpecProp[] }
SpecProp {
  field: 'fill'|'stroke'|'radius'|'paddingX'|'gap'|'fontSize'|'lineHeight'|'fontWeight'|'width'|'height'|'opacity'|'shadow'|...;
  variant?: Record<string,string>; state?: string; theme?: 'light'|'dark';
  raw: string;                                   // e.g. "Color.brandPrimary"
  tokenRef?: string; resolved: Color|number|string; unit: 'px'|'sp'|'pt'|'%';
  confidence: number; source: { file; line };
}
MappingResult {
  pair: { specId; figmaKey; figmaNodeId };
  target: { collectionId; modeId|'new'; modeName };
  rows: MappingRow[]; stats; createdAt; fileVersion;
}
MappingRow {
  specProp: SpecProp; figmaNodePath; boundVariable?: { id; name; valueInMode };
  delta: number; status: 'match'|'near'|'mismatch'|'unbound'|'missing-in-figma'|'missing-in-code';
  recommendation: { action: 'reuse'|'set-mode-value'|'create-variable'|'rebind'|'alias'|'ignore';
                    variableId?; newName?; collectionId?; scopes?; codeSyntax?; value? };
  userOverride?;
}
ChangeSet { targetFileKey; ops: Op[] }            // serializable, replayable in the source file
```

## 5. Matching and recommendation rules

- **Component pairing** looks in this order:
  1. Code Connect files (template and legacy) and Dev Resources links
  2. Normalized name similarity, plus variant-prop overlap and structural similarity
  3. Hungarian assignment
  4. User confirmation, after which we write a Dev Resource link back
- **Normalization rules**:
  - pt = dp = px at 1×; sp is flagged as scalable; rem = px × 16
  - Android hex is #AARRGGBB
  - colors are converted to the document profile and compared in OKLab
  - SwiftUI `lineSpacing` is added on top of the font's line height
  - shadow and elevation conversions are flagged as heuristics
- **Variable candidates**:
  - First, an exact `codeSyntax` match (WEB / ANDROID / iOS) against the code's tokenRef.
  - Then name similarity, filtered by resolvedType and scope:
    - fills: ALL_FILLS / FRAME_FILL / TEXT_FILL
    - padding: GAP or ALL_SCOPES
    - border: STROKE_FLOAT
    - opacity: OPACITY / COLOR_OPACITY
    - and so on for other fields
  - Then nearest value in the target mode.
  - Aliases are resolved with `resolveForConsumer`. Extended collections are read with `valuesByModeForCollectionAsync`.
- **Status thresholds** (project defaults, configurable):
  - color ΔE2000 below 1 = match, below 3 = near
  - dimensions: exact = match, within 1px = near
- **Recommendations**:
  - Bound variable equals the code value in the mode → **reuse**.
  - Bound variable differs, and the target mode is new or holds an inherited copy → **set-mode-value**. A new mode copies the left-most mode's values, so a value equal to the left-most one counts as "not yet customized".
  - Value is unbound but an existing variable matches → **rebind** (paints through `setBoundVariableForPaint`, scalars through `setBoundVariable`).
  - No candidate exists → **create-variable**, with name derived from tokenRef, scopes from the field, and codeSyntax filled for all 3 platforms. If a primitive matches, create an **alias** to it.
  - Several variables match → show them ranked and let the user pick. If a value would change other components that use the variable, flag it as a **conflict** and list the affected components.
- **Cross-platform**: the same token resolving differently on iOS and Android points to a platform mode, or to a separate Platform collection.

## 6. Phased MVP

- **P0 Spikes (about 1 week)**:
  1. webkitdirectory in the plugin iframe
  2. CORS with `X-Figma-Token` from a null origin
  3. maximum UI size
  4. which thread `fetch` runs in
  5. tree-sitter ABI and bundle size
  6. what `addMode` copies into a new mode
- **P1 Web + in-library (3–4 weeks)**:
  - zip and folder intake; React/CSS/Tailwind/DTCG parser
  - harvest the local library; screens 1, 3, 4, 5, 7 and 8 with the report frame and ChangeSet export
  - apply locally; plan and capability detection
- **P2 Visual diff + REST**:
  - Figma mode render via exportAsync; HTML code render; pixel diff
  - multi-file REST listing with caching; Code Connect parsing
- **P3 Mobile**:
  - SwiftUI and colorsets; Compose and XML (themes, night, selectors)
  - spec-to-frame render; snapshot PNG overlay
- **P4 Scale**:
  - companion CLI and CI index; LLM assist
  - Enterprise extended collections and the REST Variables path
  - batch mode across many components

## 7. Open questions for the user

1. Which Figma plan is the DS on? This decides the mode cap and whether extended collections and the REST Variables API are available.
2. What is the current variable structure? One collection with 5 brand modes, or separate Brand / Theme collections? Are mobile modes per platform (iOS and Android) or a single "Mobile"?
3. Is the component library published, and can the plugin be run inside the library file itself (needed for Apply)?
4. Which stacks exactly: SwiftUI or UIKit, Compose or XML, and React with CSS-in-JS, Tailwind or CSS vars? Is there a shared token source (Style Dictionary or DTCG)?
5. Is a PAT per user acceptable, and is an LLM allowed (and through which proxy)?
6. Can CI produce snapshot PNGs (Paparazzi or swift-snapshot-testing) for faithful mobile visuals?
7. What should the report frame contain, and where should it live: a page in the library file or the current file?
8. Is Code Connect already set up? It gives the most reliable component pairing.
9. Which screen should the Figma file node 0-1 visuals cover first? Suggested: Compare (6) + Mapping Table (7).


---

## 8. Decisions (2026-12-24)

> **Changed 2026-12-29:** each code folder is now one Figma mode, and one Figma component is linked to many code components.
> This replaces the "Variable structure" and "Platform values" rows below. See [multi-source-mapping.md](multi-source-mapping.md).

| Topic | Decision | Design impact |
|---|---|---|
| Figma plan | **Enterprise** | Extended collections and REST Variables API (read + write) are available. |
| Variable structure | One **Brand** collection, **1 mode = 1 brand** (5 brands) | Brand mode is picked per comparison (screen 3). |
| Platform values | **Extended collections** `Brand · iOS` and `Brand · Android`, inheriting all brand modes and storing overrides only | No new modes and no Platform collection. Recommendations become "override in Brand · iOS". Override scope: either all brands (sizes, radius, font) or one brand (colours). |
| Where it runs | Inside the library (direct Plugin API write) **or** from any file with a REST token | Screen 2 has a connection toggle. Apply is enabled in both modes. |
| Stacks | **SwiftUI + UIKit**, **Android XML** (layouts, styles, themes, selectors, `values-night`), **Tailwind v3/v4 + CSS / SCSS / CSS Modules** | Parsers: tree-sitter-swift (WASM), DOMParser for XML, PostCSS, a Tailwind config resolver, and Babel for JSX class extraction. |
| Browsers | Plugin UI must work in Figma desktop and in every browser Figma supports | No Chromium-only APIs. Folder intake has a zip and CI-index fallback. |
