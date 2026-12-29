# Verified research briefs

## plugin-api
VERIFIED and CORRECTED BRIEF: Figma Plugin API constraints for the code-to-Figma component and variable mapper (checked 2026-12-24 against developers.figma.com and help.figma.com)

Legend: [OK] the official docs confirm it. [FIXED] the claim was wrong or out of date and has been corrected. [UNVERIFIED] there is no official source, so this rests on inference, community reports or the need for a spike.

=== CHANGES vs ORIGINAL BRIEF (read first) ===
1. [FIXED] "Main thread has no fetch" is out of date. Figma now provides a global `fetch` in the plugin main code. Its arguments are slightly non-standard: the url must be a string, headers must be a plain object, and redirect accepts only follow or error. It is listed under Global Objects, and the network-requests guide calls `fetch` next to `figma.createText()`. The older how-plugins-run page still says fetch and setTimeout are unavailable, so the docs contradict each other. Requests from either thread are still bound by `networkAccess`, and the docs say plugin iframes have a null origin, so CORS applies and the API must send `Access-Control-Allow-Origin: *`. The setTimeout status in the main thread is [UNVERIFIED].
   https://developers.figma.com/docs/plugins/api/properties/global-fetch/ · https://developers.figma.com/docs/plugins/making-network-requests/ · https://developers.figma.com/docs/plugins/how-plugins-run/
2. [FIXED] Variables REST API eligibility is narrower than "Enterprise-only". The docs say it is "available to full members of Enterprise orgs". Both /variables/local and /variables/published need `file_variables:read`, and POST needs `file_variables:write` plus edit access to the file.
3. [FIXED] The COLOR_OPACITY scope for FLOAT variables is new in Update 139 (2026-09-17). The same update added composed color variables (`VariableComposedColor`). The matcher has to handle composed colors.
4. [NEW] Update 141 (2026-10-15) lets plugins read and edit colors natively in OKLAB, OKLCH, HSL, HSB and DISPLAY_P3, and paints can keep a `sourceColor`. This helps OKLab colour-distance matching, and DISPLAY_P3 matters for iOS tokens.
5. [NEW] Update 143 (2026-11-18) fixed `setBoundVariableForEffect` and `setBoundVariableForLayoutGrid`, so passing null now clears only the field you name.
6. [NEW] Slots reached general availability on 2026-06-10 (Plugin API update). This is relevant when mapping code children or slot props to component structure. Its details for this use case are [UNVERIFIED].
7. [UNVERIFIED] A forum post from February 2026 mentions `figma.teamLibrary.getAvailableLibraryComponentsAsync()`, which returns only components that are already enabled or used. It is NOT on the official teamLibrary page, which lists only the two variable methods. Do not rely on it. Forum threads from 2026 also report that teamLibrary returns stale or cached variable data after a library publish, and that changes to library subscriptions mid-session are not detected. Figma staff logged a request for a "full library discovery API" (July 2026) but have not shipped it.

=== 1. READING COMPONENTS AND VARIABLES FROM OTHER FILES ===
- [OK] figma.teamLibrary has exactly two documented methods, and both are for variables:
  - getAvailableLibraryVariableCollectionsAsync() covers the libraries that are enabled for the current file.
  - getVariablesInLibraryCollectionAsync(key) rejects if the collection does not exist, the user lacks access, or the request fails.
  https://developers.figma.com/docs/plugins/api/figma-teamlibrary/
- [OK] The manifest needs "permissions": ["teamlibrary"], otherwise the methods throw. The docs say verbatim that it is "not possible to enable libraries via the Plugin API", so the user enables them by hand.
- [OK] The docs list no teamLibrary method for components or styles (see item 7 above).
- [OK] Import functions (https://developers.figma.com/docs/plugins/api/figma/):
  - importComponentByKeyAsync returns ComponentNode, and importComponentSetByKeyAsync returns ComponentSetNode. Both reject when no PUBLISHED component (or component set) has that key, or when the request fails.
  - importStyleByKeyAsync returns BaseStyle.
  - figma.variables.importVariableByKeyAsync rejects when no PUBLISHED variable has that key. The Variable page says "you can only import variables that are already published", even though local variables also have a key.
- [OK] VariableCollection.key works with teamLibrary only for collections that are already published.
- [OK] Hard limits:
  - A plugin sees only the open file.
  - Assets from other files can be reached only if they are published and you have their key.
  - The REST file-level component endpoints need a main file key; the docs say it "must be a main file key, not a branch key".
- Workarounds:
  - A. REST from the plugin (UI iframe or main-thread fetch), authenticated with a PAT or OAuth. https://developers.figma.com/docs/rest-api/component-endpoints/
    - All component endpoints are Tier 3 [OK]. Scopes [OK]:
      - files/:key/components and files/:key/component_sets need library_content:read.
      - teams/:id/components and teams/:id/component_sets need team_library_content:read.
      - components/:key and component_sets/:key need library_assets:read.
    - The team endpoints paginate (page_size default 30, max 1000, before/after cursors). The file endpoints do NOT paginate.
    - Response fields: key, file_key, node_id, thumbnail_url, name, description, updated_at, created_at, user, containing_frame.
    - Manifest: "networkAccess": {"allowedDomains": ["https://api.figma.com"]}.
    - Whether api.figma.com returns `Access-Control-Allow-Origin: *` for null-origin requests is [UNVERIFIED]; it is a spike.
  - B. The REST Variables API is limited to full members of Enterprise orgs (see change 2). On other plans, read variables with teamLibrary plus importVariableByKeyAsync, then read valuesByMode.
  - C. Harvest mode, in which the plugin runs once inside each library file, works as described:
    - Use getLocalVariableCollectionsAsync and findAllWithCriteria.
    - Cache the results in clientStorage (5 MB) or in sharedPluginData (100 kB per entry).
  - D. Running the plugin inside the DS library file itself remains the recommended primary flow for writes.

=== 2. VARIABLES API ===
(https://developers.figma.com/docs/plugins/api/figma-variables/ · /VariableCollection/ · /Variable/ · /VariableScope/)
- [OK] createVariableCollection(name). createVariable(name, collection: VariableCollection, resolvedType) takes the collection object, not an id.
- [OK] Collection modes:
  - addMode(name) returns modeId.
  - renameMode(modeId, newName) and removeMode(modeId) are available.
  - defaultModeId is read-only.
  - hiddenFromPublishing can be set only on local collections.
- [OK] Values and aliases:
  - setValueForMode is available. On an extended collection's mode it stores an override.
  - valuesByMode is read-only and does not resolve aliases. resolveForConsumer(node) returns the resolved value and type.
  - createVariableAlias and createVariableAliasByIdAsync are available.
  - setBoundVariableForPaint, setBoundVariableForEffect and setBoundVariableForLayoutGrid accept null to unbind.
- [OK] The deprecated sync getters (getVariableById, getVariableCollectionById, getLocalVariables, getLocalVariableCollections) throw under "documentAccess": "dynamic-page".
- [OK] Remote variables are read-only, as reported by the `remote` flag.
- Mode limits:
  - [OK] addMode throws "in addMode: Limited to N modes only".
  - [OK] Help-center plan table (https://help.figma.com/hc/en-us/articles/360040328273): Professional "Up to 10 modes per collection", Organization "Up to 20", Enterprise "Unlimited modes with extended collections".
  - [UNVERIFIED] The Starter cell is blank in that table. Treat Starter as a single mode and detect the limit at runtime.
- [OK] Scopes:
  - FLOAT has 15: ALL_SCOPES, TEXT_CONTENT, CORNER_RADIUS, WIDTH_HEIGHT, GAP, OPACITY, COLOR_OPACITY (new in 2026), STROKE_FLOAT, EFFECT_FLOAT, FONT_WEIGHT, FONT_SIZE, LINE_HEIGHT, LETTER_SPACING, PARAGRAPH_SPACING, PARAGRAPH_INDENT.
  - COLOR has 7: ALL_SCOPES, ALL_FILLS, FRAME_FILL, SHAPE_FILL, TEXT_FILL, STROKE_COLOR, EFFECT_COLOR.
  - STRING has 4: ALL_SCOPES, TEXT_CONTENT, FONT_FAMILY, FONT_STYLE.
  - When ALL_SCOPES is set, no other scope can be set. When ALL_FILLS is set, no other fill scope can be set.
- [OK] codeSyntax:
  - It is read-only. Write it with setVariableCodeSyntax(platform, value) and remove it with removeVariableCodeSyntax(platform).
  - The platform strings are exactly 'WEB', 'ANDROID' and 'iOS'. Using codeSyntax as the join key is a sound design choice.
- [OK] Extended collections (Enterprise only, Update 121, 2025-11-20): https://developers.figma.com/docs/plugins/updates/2025/11/20/version-1-update-121
  - figma.variables.extendLibraryCollectionByKeyAsync(key, name) works on a library or local collection.
  - collection.extend(name) works on local collections only. On other plans it throws "in extend: Cannot create extended collections outside of enterprise plan".
  - Related API: valuesByModeForCollectionAsync, removeOverrideForMode, removeOverridesForVariable, variableOverrides, mode.parentModeId, isExtension.
  - [UNVERIFIED] Community reports say modes, alias names and scopes cannot be edited in an extension.

=== 3. PLUGIN UI, FILE ACCESS, NETWORK, STORAGE ===
- [OK] showUI options (https://developers.figma.com/docs/plugins/api/properties/figma-showui/):
  - width defaults to 300 (minimum 70). height defaults to 200 (minimum 0).
  - Other options: title, position, visible, themeColors.
  - figma.ui.resize(w, h) changes the size at runtime. The docs state no maximum.
  - [UNVERIFIED] The actual clamping at about 1200x800 and above is a spike.
- [OK] The UI loads in a null-origin iframe by default. If you navigate the iframe to a custom URL it gets a real origin, and messages then need a pluginId and the 'https://www.figma.com' target origin.
- [OK] postMessage cannot send Blob, ArrayBuffer, or typed arrays other than Uint8Array. Data is handled like serialized JSON. https://developers.figma.com/docs/plugins/creating-ui/
- [OK] Canvas drops from the null-origin iframe need pluginDrop. pluginDrop can carry an array of File objects.
- Folder access:
  - [UNVERIFIED] These come from a forum thread and inference: showDirectoryPicker is blocked in the iframe, and webkitdirectory and in-iframe folder drag-and-drop (webkitGetAsEntry) work. Figma documents none of them, so keep spike 1.
  - JSZip upload and a companion CLI that produces a manifest remain valid fallbacks.
- [OK] Manifest (https://developers.figma.com/docs/plugins/manifest/):
  - networkAccess.allowedDomains is required when networkAccess is present and needs at least one entry. Schemes are http, https, ws and wss. Use ["none"] to block all access.
  - devAllowedDomains is optional.
  - reasoning is required if allowedDomains includes "*" or local/dev servers.
  - Allowed domains are shown on the Community page. Undeclared domains are blocked.
  - documentAccess "dynamic-page" is required for new plugins.
  - Permissions: currentuser, activeusers, fileusers, payments, teamlibrary.
- [OK] clientStorage (https://developers.figma.com/docs/plugins/api/figma-clientStorage/):
  - 5 MB per plugin, counted as key length plus JSON value size (Uint8Array counts as raw bytes).
  - Methods: getAsync, setAsync, deleteAsync, keysAsync.
  - It is local, not synced, and scoped to the plugin ID. Changing the plugin ID loses the data, and clearing the browser cache may wipe it.
  - It is private for stability, not security, so do not store a PAT there without warning the user.
- [OK] setSharedPluginData: the namespace, key and value together must not exceed 100 kB per entry. https://developers.figma.com/docs/plugins/api/properties/nodes-setsharedplugindata/
- [UNVERIFIED] IndexedDB persistence in a null-origin iframe.

=== 4. RENDERING AND VISUAL DIFF ===
- [OK] exportAsync (https://developers.figma.com/docs/plugins/api/properties/nodes-exportasync/):
  - PNG, JPG and PDF return Uint8Array. The default is PNG at 1x.
  - SVG_STRING returns a string. JSON_REST_V1 returns an object shaped like the REST response.
  - Video formats (MP4, GIF, WEBM) work only on top-level animated frames.
- [OK, per API shape] Render flow:
  1. Import by key.
  2. Create an instance on a scratch frame.
  3. Call setExplicitVariableModeForCollection(collection, modeId) on it.
  4. Export PNG.
  5. Remove the scratch frame.
  6. Send the Uint8Array to the UI.
  - The exact signature was not re-fetched: https://developers.figma.com/docs/plugins/api/properties/ExplicitVariableModesMixin-setexplicitvariablemodeforcollection/
- Code-side render options are unchanged: an HTML approximation for the MVP, a Storybook iframe, or CI screenshots. These are design choices, not API claims.

=== HARD CONSTRAINTS (corrected) ===
1. The plugin can read and write only the open file. Other files are reachable through published assets by key, or through REST with a token. [OK]
2. There is no documented Plugin API to list library components. teamLibrary covers variables only, needs "teamlibrary", and the user must enable libraries by hand. teamLibrary data may be stale after a publish (community reports). [OK + UNVERIFIED note]
3. Only local variables and collections are editable. Overrides on Enterprise extended collections are the exception. [OK]
4. Modes per collection: Professional 10, Organization 20, Enterprise unlimited via extended collections, Starter not stated. addMode throws at the limit. [OK]
5. extend() is Enterprise-only and throws on other plans. [OK]
6. The REST Variables API is limited to full members of Enterprise orgs (file_variables:read and file_variables:write). [FIXED]
7. Folder access is undocumented. Picker, webkitdirectory and drag-and-drop behaviour must be spiked. [UNVERIFIED]
8. [FIXED] Network: Figma's `fetch` is available in plugin code, but the docs contradict each other on threads (see change 1). All requests are bound by the networkAccess allowlist and by CORS from a null origin. The DOM exists only in the iframe.
9. clientStorage is 5 MB, local and not secure. Shared plugin data is 100 kB per entry. [OK]
10. There is no documented maximum UI size, so the plugin needs its own resize handle. [OK]
11. postMessage carries no Blob or ArrayBuffer, so send Uint8Array. [OK]
12. Code components cannot be rendered natively in Figma. [design fact]

=== RECOMMENDED ARCHITECTURE: adjustments ===
- The REST calls can run from main-thread fetch or the iframe. Both still need allowedDomains and a CORS check.
- Use the native OKLAB/OKLCH colour APIs (Update 141) for colour-distance matching. Handle VariableComposedColor (Update 139) and DISPLAY_P3 source colours for iOS.
- Include COLOR_OPACITY when filtering opacity tokens.
- Add a "refresh library data" step and warn that teamLibrary results can lag behind a fresh publish.
- Spikes, unchanged:
  1. webkitdirectory and folder drag-and-drop.
  2. UI size beyond 1400x900.
  3. CORS on api.figma.com from a null origin.
- Added spike 4: confirm which thread `fetch` runs in, given the contradicting docs.

Sources checked: the developers.figma.com pages for teamLibrary, figma, figma-variables, Variable, VariableCollection, VariableScope, showUI, creating-ui, how-plugins-run, global-fetch, making-network-requests, manifest, clientStorage, setSharedPluginData, exportAsync, the REST component-endpoints and variables-endpoints pages, the plugin updates page (Updates 121 and 134–143), and help.figma.com article 360040328273. Forum (non-official): https://forum.figma.com/suggest-a-feature-11/full-library-discovery-api-55933 and https://forum.figma.com/report-a-problem-6/figma-teamlibrary-returns-stale-library-variable-data-after-library-publish-update-52411

## rest-api
VERIFIED BRIEF: Figma REST API and Plugin API limits for the "Code to Figma" plugin
(Re-checked 2026-12-24 against developers.figma.com and help.figma.com. Each claim is tagged [OK] verified, [FIXED] corrected, or [UNVERIFIED].)

SUMMARY OF CORRECTIONS
1. RATE-LIMIT TABLE WAS WRONG. The brief shifted every plan one column to the left. The page's HTML has a rowspan=2 Starter cell that covers both seat rows. Correct Dev/Full values:
   - Starter: same caps as View/Collab
   - Professional: 10 / 25 / 50 per min (Tier 1 / 2 / 3)
   - Organization: 15 / 50 / 100 per min
   - Enterprise: 20 / 100 / 150 per min
2. View/Collab seats also have Tier 2 and Tier 3 limits: up to 5/min and up to 10/min. The brief showed "—".
3. REST file JSON DOES include `boundVariables`. The Variables endpoints page states this, so it is no longer an open risk.
4. Mode limits are now official, from the plans help page: Pro 10, Org 20, Enterprise "unlimited modes with extended collections". They were previously tagged forum-only.
5. Plan access tokens exist only on Organization and Enterprise, and are in beta.
6. PAT rate limits follow the plan of the file being requested, not the user's own plan.

1. ENDPOINTS
- GET /v1/files/:file_key/components [OK]
  - Returns "a list of published components within a file library".
  - Fields: key, file_key, node_id, thumbnail_url, name, description, created_at, updated_at, user, containing_frame.
  - Scope library_content:read. Tier 3. No pagination parameters.
  - Needs a main file key, not a branch key: "it is not possible to publish from branches."
  - Returns published components only.
  - [UNVERIFIED] "Works on any plan that can publish libraries (Professional and up)". The page names no plan restriction, so this is an inference.
  - Source: https://developers.figma.com/docs/rest-api/component-endpoints/
- GET /v1/files/:file_key/component_sets [OK]
  - Same as above, returned as `component_sets`.
  - Published only. library_content:read. Tier 3 (part of the "Components & Styles" group).
- GET /v1/components/:key [OK]
  - Scope library_assets:read. Tier 3.
  - The scopes page describes library_assets:read as covering "individual published components".
- GET /v1/files/:key and GET /v1/files/:key/nodes?ids=&depth=&geometry=paths [OK]
  - Scope file_content:read. Tier 1.
  - Returns the full tree, including unpublished components.
  - `:key` accepts a file key or a branch key. GET file has a `branch_data` parameter.
  - The nodes map can contain null for ids that do not exist.
  - [FIXED] Nodes in the GET file response include a `boundVariables` property that holds the bound variable's id. Remote variables show up as subscribed ids. Resolving names and values still needs GET /variables/local (Enterprise) or the Plugin API.
  - Spike item kept, but narrowed: confirm /nodes returns boundVariables the same way GET file does.
  - Sources: https://developers.figma.com/docs/rest-api/file-endpoints/ and https://developers.figma.com/docs/rest-api/variables-endpoints/
- GET /v1/images/:key [OK]
  - Formats jpg, png, svg, pdf. Scale 0.01–4.
  - Up to 32 megapixels; larger images are scaled down rather than failed.
  - URLs expire after 30 days. A null entry means the render failed.
  - Scope file_content:read. Tier 1.
- Variables: GET /variables/local, GET /variables/published, POST /variables [OK]
  - Enterprise only. The docs say "you must have a Full seat in an Enterprise org; guests cannot use the API", and each endpoint says "available to full members of Enterprise orgs".
  - GET needs view access and file_variables:read. Tier 2.
  - POST needs edit access and file_variables:write. Tier 3.
  - The scopes page marks both scopes Enterprise only.
  - Variables changed through the API must be published before other files can use them.
  - GET /variables/published does not return modes. Use /local in the same file to read mode values.
  - Sources: https://developers.figma.com/docs/rest-api/variables-endpoints/ and https://developers.figma.com/docs/rest-api/scopes/

2. AUTHENTICATION
- PAT [OK]
  - Sent in the `X-Figma-Token` header. Expiry and scopes are set when the token is created.
  - Maximum expiry is 90 days, stated in the plan-access-tokens comparison table.
  - Creation of non-expiring PATs was removed. The REST changelog dates this to Dec 11 2025.
  - [UNVERIFIED] Whether old non-expiring PATs still work.
  - Rate limits are counted per user, per plan. [FIXED] The plan is that of the resource requested: a Starter-plan file is limited at Starter rates even when the user has an Enterprise seat. All requests with one PAT share one budget.
  - Sources: https://developers.figma.com/docs/rest-api/personal-access-tokens/, https://developers.figma.com/docs/rest-api/plan-access-tokens/, https://developers.figma.com/docs/rest-api/changelog, https://developers.figma.com/docs/rest-api/rate-limits/
- OAuth 2 [OK]
  - Uses a Bearer token. Limits are counted per user, per plan, per app.
  - Needs an app registration and a callback server.
- Plan access tokens [FIXED]
  - Organization and Enterprise plans only. Created by an org admin (with MFA) at figma.com/developers/tokens.
  - Maximum expiry 1 year. Optional resource allowlist.
  - Counted per token, per plan. Docs describe them as beta.
- Minimum scopes [OK]
  - library_content:read
  - file_content:read
  - optionally library_assets:read
  - file_variables:read and file_variables:write on Enterprise only
- `files:read` is deprecated [OK]. projects:read and project_metadata:read are also deprecated.

3. RATE LIMITS [FIXED] (https://developers.figma.com/docs/rest-api/rate-limits/)

| Tier | Seat | Starter | Professional | Organization | Enterprise |
|---|---|---|---|---|---|
| Tier 1 (GET file, nodes, images) | View/Collab | up to 20/month | up to 20/month | up to 20/month | up to 20/month |
| Tier 1 | Dev/Full | up to 20/month (same cell) | 10/min | 15/min | 20/min |
| Tier 2 (GET variables, image fills, …) | View/Collab | up to 5/min | up to 5/min | up to 5/min | up to 5/min |
| Tier 2 | Dev/Full | up to 5/min (same cell) | 25/min | 50/min | 100/min |
| Tier 3 (components, component_sets, file metadata, POST variables) | View/Collab | up to 10/min | up to 10/min | up to 10/min | up to 10/min |
| Tier 3 | Dev/Full | up to 10/min (same cell) | 50/min | 100/min | 150/min |

- View/Collab values are upper bounds and may be lower under load.
- Headers on a 429 response [OK]:
  - Retry-After, in seconds
  - X-Figma-Plan-Tier: enterprise, org, pro, starter or student. This is the plan of the RESOURCE being requested.
  - X-Figma-Rate-Limit-Type: low or high
  - X-Figma-Upgrade-Link
- "Leaky bucket" [UNVERIFIED]: not seen on the current page.
- Design implications (still valid, and more urgent):
  - On a Starter-plan library file, Tier 1 is about 20 calls a MONTH for every seat type.
  - Cache aggressively, keyed by file version. Batch ids. Honour Retry-After.
  - Warn on Starter files and on View/Collab seats.

4. PLUGIN SIDE
- Network [OK]
  - Iframe origin is null, so the target needs `Access-Control-Allow-Origin: *`.
  - Manifest: `networkAccess.allowedDomains` lists every domain called. `reasoning` is required for "*" or a localhost URL. `devAllowedDomains` holds localhost URLs.
  - Unlisted domains fail with a CSP error.
  - fetch is available in the main plugin code.
  - [UNVERIFIED] Whether api.figma.com CORS accepts X-Figma-Token from a null origin. Keep this as a spike.
  - Source: https://developers.figma.com/docs/plugins/making-network-requests/
- clientStorage [OK]
  - 5MB per plugin, on the user's machine, not synced, tied to the plugin ID.
  - Stored "privately for stability, not security"; users can inspect it with effort.
  - May be cleared when the user clears browser data or cache.
  - Recommendations unchanged: a forget-token button and a session-only option.
  - Source: https://developers.figma.com/docs/plugins/api/figma-clientStorage/
- figma.teamLibrary [OK]
  - Needs the "teamlibrary" permission.
  - Only two methods: getAvailableLibraryVariableCollectionsAsync and getVariablesInLibraryCollectionAsync.
  - Variables only; no component listing.
  - The user must enable the library in the UI first: "Currently it is not possible to enable libraries via the Plugin API."
  - [UNVERIFIED] "every plan with libraries".
  - Source: https://developers.figma.com/docs/plugins/api/figma-teamlibrary/
- Import by key [OK]
  - importComponentSetByKeyAsync and importVariableByKeyAsync: the docs say "Promise is rejected if there is no published … with that key".
  - importComponentByKeyAsync: same team-library behaviour; its own doc text was not re-fetched.
  - Source: https://developers.figma.com/docs/plugins/api/figma/
- Writing variables
  - [OK] setBoundVariable requires the variable type to match the field.
  - [OK] Extended collections (extendLibraryCollectionByKeyAsync) are Enterprise only: "This feature is limited to the Enterprise plan."
  - [UNVERIFIED in docs, but standard behaviour] Library (remote) variables are read-only from a consumer file; the docs do not cover editing them. Keep "run the plugin in the library file to apply".
  - Source: https://developers.figma.com/docs/plugins/working-with-variables/
- Mode limits [FIXED]
  - Official plans page: Professional "Up to 10 modes per collection", Organization "Up to 20".
  - Enterprise: "Unlimited modes with extended collections". The cap for a base collection is not stated; 40 is a forum figure only [UNVERIFIED].
  - Starter: blank on the page [UNVERIFIED].
  - The variables help page only says limits depend on plan.
  - [UNVERIFIED] "5,000 variables per collection": not found on the cited help page.
  - The plugin should still read the mode count before calling addMode. 5 brands × a light/dark × platform matrix will exceed 10 or 20 quickly, so suggest splitting brand and platform into separate collections.
  - Sources: https://help.figma.com/hc/en-us/articles/360040328273 and https://help.figma.com/hc/en-us/articles/15343816063383

5. ARCHITECTURE: CHANGES ONLY
- A (listing): unchanged.
  - Published library: Tier 3 /component_sets and /components.
  - Unpublished library: Tier 1 /nodes, cached.
  - Add: on Starter-plan library files, Tier 1 is effectively unusable (20 calls a month). Require a published library, or have the user run the plugin inside the library file and read nodes directly with the Plugin API at no REST cost.
  - Add: REST node JSON gives boundVariables ids, so an unpublished library can be partly analysed without importing. Resolving variable names needs Enterprise /variables/local, or the Plugin API in that file.
- B (variables): unchanged.
  - Enterprise: REST GET /local and POST, then publish.
  - Others: teamLibrary plus importVariableByKeyAsync to read; run inside the library file to write; report and JSON change-set for any file.
  - Add: GET /variables/published returns no mode values.
- C (plan detection): refine.
  - A 403 on /variables/local can also mean a non-Full seat, a guest, or a missing scope, not only a non-Enterprise plan. Show the reason.
  - X-Figma-Plan-Tier describes the library file's plan, which is the plan that matters here.
- D (spikes):
  1. CORS with X-Figma-Token from a null origin. Still open.
  2. boundVariables in REST. Largely answered: present in GET file. Confirm for /nodes.
  3. Mode limits. Now known: Pro 10, Org 20.
  4. 90-day PAT expiry. Confirmed. Handle a 403 by sending the user to the re-auth UI.
  5. Tier 1 budget. Wider than stated: about 20 a month for View/Collab on any plan, AND for every seat on a Starter-plan file.

## code-parsing
VERIFIED AND CORRECTED BRIEF: code-parsing for the code-to-Figma plugin (checked 2026-12-24)

How to read the tags:
- [OK] means an official source confirms it.
- [FIXED] means the original was wrong or out of date.
- [UNVERIFIED] means I found no authoritative source, so it needs a spike or test.
- [unchanged] means design or engineering advice, not a factual claim about Figma. I did not check these.

== CORRECTIONS THAT CHANGE THE ARCHITECTURE ==

1. [FIXED] Mode limits were raised.
   - Current limits per collection: Professional up to 10, Organization up to 20, Enterprise "Unlimited modes with extended collections". Starter is blank in the table.
   - The old 4/4/40 figures are out of date.
   - 5 brands × 3 platforms × 2 themes = 30 still exceeds Professional and Organization. Split into separate collections (Brand / Platform / Theme), or on Enterprise use extended collections, which are built for multi-brand.
   - Source: https://help.figma.com/hc/en-us/articles/360040328273
   - Source: https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables

2. [FIXED] The REST components endpoints only list PUBLISHED library items.
   - GET /v1/files/:key/components and /v1/files/:key/component_sets return published components only. They need a main file key (not a branch key) and the `library_content:read` scope. component_sets is Tier 3.
   - Unpublished or WIP components need GET /v1/files/:key (the full tree) or /v1/files/:key/nodes?ids=.
   - Images: rendering nodes is GET /v1/images/:key?ids=. GET /v1/files/:key/images only returns URLs for image fills. The brief listed "/images" ambiguously.
   - Source: https://developers.figma.com/docs/rest-api/component-endpoints/
   - Source: https://developers.figma.com/docs/rest-api/file-endpoints

3. [FIXED] importVariableByKeyAsync lives on figma.variables, not figma.teamLibrary.
   - figma.teamLibrary has only two methods: getAvailableLibraryVariableCollectionsAsync() and getVariablesInLibraryCollectionAsync(key).
   - The Plugin API has no team-library method for components. Importing needs the published key: figma.importComponentByKeyAsync / importComponentSetByKeyAsync.
   - Source: https://developers.figma.com/docs/plugins/api/figma-teamlibrary/

4. [FIXED] The main thread does have a fetch.
   - Figma's docs say browser APIs, fetch included, are not "directly" available in the sandbox.
   - But the Plugin API exposes a global `fetch` with small differences: the URL must be a string, headers a plain object, the body a string or Uint8Array.
   - Recommendation: still route LLM and REST calls through the UI iframe for CORS and simplicity. The claim of "no fetch" in the main thread was wrong.
   - WebAssembly in the main thread is not documented either way, so keep treating it as unavailable [UNVERIFIED].
   - Source: https://developers.figma.com/docs/plugins/how-plugins-run/
   - Source: https://developers.figma.com/docs/plugins/api/properties/global-fetch/

5. [FIXED] WASM grammar sizes are larger than the 1–3 MB stated.
   - Measured from tree-sitter-wasms@0.1.13 on npm (raw sizes):
     - swift 3.1 MB
     - kotlin 4.1 MB
     - tsx 2.4 MB
     - typescript 2.3 MB
     - javascript 0.65 MB
     - css 0.1 MB
   - swift + kotlin + tsx is about 9.6 MB raw, or about 12.8 MB once base64-inlined (+33%).
   - Mitigations:
     - lazy-load each grammar from an allowedDomains CDN (an exception to the no-CDN rule)
     - build slimmer grammars yourself with `tree-sitter build --wasm`
     - for web code, use @babel/parser instead of tsx WASM
   - [UNVERIFIED] whether Figma enforces a size cap on ui.html when publishing a plugin.

6. [FIXED/RISK] tree-sitter-wasms is stale.
   - Its grammars were built with tree-sitter-cli ^0.20.8 (tree-sitter-swift ^0.4.0, tree-sitter-kotlin ^0.3.1). It was last modified 2025-10.
   - The current web-tree-sitter is 0.27.3. Grammars built with the old ABI or Emscripten may not load in new web-tree-sitter versions [UNVERIFIED: test it].
   - Either pin a matching web-tree-sitter, or compile current grammars yourself:
     - alex-pinkus/tree-sitter-swift
     - fwcd/tree-sitter-kotlin, or the newer tree-sitter-grammars/tree-sitter-kotlin-ng (npm @tree-sitter-grammars/tree-sitter-kotlin 1.1.0)
   - Source: `npm view tree-sitter-wasms` / `npm view web-tree-sitter` (run 2026-12-24)

7. [FIXED] Folder picking has not been shown to work.
   - showDirectoryPicker: Chromium throws "Cross origin sub frames aren't allowed to show a file picker". A Figma forum post from 2026-09 reports it returns undefined inside a plugin. Do not use it. [OK]
   - `<input type="file" webkitdirectory>` inside the Figma plugin iframe: I found no source confirming it works [UNVERIFIED]. Build a 1-day spike first.
   - Drag-and-drop of a folder: a 2022 Figma thread found the drop event exposes only the folder name.
   - Fallback: accept a .zip of the component folder and unzip it in the iframe (JSZip / fflate), or have a small CLI or CI step emit an index JSON.
   - Source: https://forum.figma.com/ask-the-community-7/file-system-access-api-for-plugins-57853
   - Source: https://forum.figma.com/archive-21/plugin-development-get-files-in-dropped-folder-24954
   - Source: https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory

8. [FIXED] Prior art: the Figma MCP server now writes to the canvas.
   - `use_figma` runs Plugin API code in a file. It builds components, variants, variables and auto layout from existing DS variables and components.
     - Plans: Professional, Education, Organization and Enterprise.
     - Needs edit access.
     - Returns up to 48,000 bytes per call.
     - Cannot add new images on its own; images go through `upload_assets` or `generate_image`.
   - `generate_figma_design` (code to canvas) captures live WEB UI as layers. Remote server only.
   - Together these give an agent-driven alternative or companion to a hand-built plugin, but they are still web-only for rendering and have no per-mode diff against existing variables.
   - Source: https://developers.figma.com/docs/figma-mcp-server/write-to-canvas
   - Source: https://developers.figma.com/docs/figma-mcp-server/code-to-canvas/
   - Source: https://www.figma.com/blog/the-figma-canvas-is-now-open-to-agents/

9. [FIXED] Code Connect has plan limits.
   - Requires a Dev or Full seat on Professional, Organization or Enterprise. Professional allows 1 active library and 1 active framework.
   - Template files (recommended) are framework-agnostic. The legacy CLI covers React/React Native, HTML (Web Components, Angular, Vue), SwiftUI and Compose.
   - Source: https://developers.figma.com/docs/code-connect/

== 0. PLUGIN RUNTIME CONSTRAINTS (corrected) ==

Two contexts:
- Main thread:
  - Figma scene access, modern JS and the Figma `fetch` global.
  - No DOM, setTimeout or XHR "directly".
  - WASM undocumented [UNVERIFIED].
- UI iframe:
  - full browser APIs and DOM, no scene access
  - talks to the main thread via postMessage [OK]
- Iframe origin is "null": not stated on that docs page [UNVERIFIED], but widely relied on.
- Put parsing, WASM, LLM calls and HTML rendering in the iframe, in a Web Worker. Put Figma reads and writes in the main thread.
  https://developers.figma.com/docs/plugins/how-plugins-run/

Storage and network:
- figma.clientStorage: "Each plugin gets a total of 5MB of storage." [OK] Store the parsed index, not raw files.
  https://developers.figma.com/docs/plugins/api/figma-clientStorage/
- manifest networkAccess.allowedDomains must list the LLM, proxy, CDN and api.figma.com hosts [OK, standard manifest field].

Other-file components:
- The Plugin API cannot list another file's components [OK].
- Option A: run the plugin in the library file. Use figma.loadAllPagesAsync() then figma.root.findAllWithCriteria({types:['COMPONENT','COMPONENT_SET']}).
- Option B: REST with a user personal access token:
  - /v1/files/:key/components and /component_sets for published items
  - /v1/files/:key or /nodes for everything else
  - /v1/images/:key for renders
  - then figma.importComponentByKeyAsync(key), which works on published components only

Variables:
- Local: getLocalVariableCollectionsAsync, figma.variables.createVariable(name, collection, resolvedType), setValueForMode, collection.addMode, createVariableAlias.
- Library: figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync / getVariablesInLibraryCollectionAsync, then figma.variables.importVariableByKeyAsync.
- Library variables are read-only from a consumer file [OK by design]. Adding modes or values happens in the owning file, so ship a ChangeSet export plus an "apply in source file" flow.
- REST Variables API: "you must have a Full seat in an Enterprise org; guests cannot use the API." [OK]
  https://developers.figma.com/docs/rest-api/variables/
- Mode caps: 10 / 20 / unlimited with extended collections on Enterprise (see correction 1).

Reading a component:
- boundVariables includes:
  - fills / strokes / effects / layoutGrids: arrays of VariableAlias. In the paint objects the binding is paint.boundVariables.color.
  - topLeftRadius / topRightRadius / bottomLeftRadius / bottomRightRadius: a `cornerRadius` binding shows up under these four keys on frames and rectangles.
  - textRangeFills
  - componentProperties
  - VariableBindableNodeField items: width, height, min/max, padding*, itemSpacing, counterAxisSpacing, strokeWeight, opacity, visible, characters and so on.
  - Text fields: fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, lineHeight, paragraphSpacing, paragraphIndent. Read them via text-range bound variables.
  - [OK for the keys listed on the doc page; the full enum lists are on linked pages and I did not fetch them]
  https://developers.figma.com/docs/plugins/api/properties/nodes-boundvariables/
- Also read componentPropertyDefinitions, resolvedVariableModes / explicitVariableModes, variable.resolveForConsumer(node), and node.setExplicitVariableModeForCollection(collection, modeId) [standard API, not re-fetched].
- Render: exportAsync({format:'PNG', constraint:{type:'SCALE', value:2}}) on a temporary instance whose mode has been set [standard].
- Color space: figma.root.documentColorProfile is read-only (Update 73). Documents can be sRGB or Display P3, so convert to the document profile [OK]. There are forum reports of P3 rendering bugs.
  https://developers.figma.com/docs/plugins/updates/2023/08/10/version-1-update-73/
  https://developers.figma.com/docs/plugins/api/RGB

== 1. EXTRACTION PER PLATFORM == [unchanged except as noted]

- Engine: web-tree-sitter plus self-built or pinned grammars (see corrections 5 and 6), with queries (.scm).
- Web: @babel/parser (ts+jsx) plus postcss / postcss-scss / postcss-value-parser. This avoids the 2.4 MB tsx grammar.
- iOS:
  - SwiftUI modifier chains, ButtonStyle (configuration.isPressed), @Environment(\.isEnabled), enum variants
  - UIKit property assignments and UIButton.Configuration
  - tokens from *.colorset/Contents.json (sRGB or display-p3; "appearances" give light and dark) and Swift static-let token files: build the symbol table first
- Android:
  - Compose modifier chains, ButtonDefaults.*Colors (states), collectIsPressedAsState, MaterialTheme.colorScheme resolved through light/darkColorScheme, @Preview params
  - XML resources via DOMParser: values / values-night / dimens / themes (resolve ?attr chains), color selectors give states, values-sw600dp etc. give breakpoints
- Web:
  - TS union props map to variants
  - cva / tailwind-variants tables
  - CSS vars resolved against :root and [data-theme], pseudo-classes give states, @media gives breakpoints
  - Tailwind config parsed statically (do not execute user JS), or v4 @theme
  - DTCG / Style Dictionary / Tokens Studio JSON
- Pipeline: classify files, then token table, then component detection, then per-component ComponentSpec keeping tokenRef and resolved value, then cross-platform grouping by fuzzy name, confirmed by the user.

== 2. NORMALIZATION == [unchanged; core facts OK]

- pt = dp = px at 1x. sp is px at fontScale 1, flagged scalable. rem = px × root size (default 16). em and % are flagged.
- Android hex is #AARRGGBB (alpha first). CSS 8-digit hex is #RRGGBBAA. [OK]
- Figma letterSpacing and lineHeight accept PIXELS or PERCENT; lineHeight also accepts AUTO [OK, standard API].
- SwiftUI lineSpacing is extra spacing on top of the font's line height.
- iOS shadow radius ≈ CSS blur/2, and Compose elevation goes through a Material table: both are heuristics [UNVERIFIED], so flag them.
- ΔE2000 thresholds (<1 identical, <3 near) are a project convention, not a standard.

== 3. LLM-ASSISTED EXTRACTION == [unchanged]

- Hybrid: the AST is the source of truth. The LLM only fills `unknown` gaps, groups variants, matches names and writes report text.
- Reject any LLM value that cannot be traced to the source.
- Opt-in, through the team's own proxy, which must be in allowedDomains.

== 4. PRIOR ART (corrected) ==

- Code Connect: links components to code snippets in Dev Mode. No style extraction or variable diff. Plan limits as in correction 9.
- Figma MCP server:
  - use_figma: Plugin API writes, including components and variables
  - generate_figma_design: web UI to layers
  - search_design_system / get_variable_defs: reads
  - No SwiftUI/Compose source rendering and no per-mode diff. Usable as an automation path next to the plugin.
- Tokens Studio, Style Dictionary, Supernova, Specify: token pipelines, mostly one-way. They do not parse component code [unchanged, not re-verified].
- html.to.design / story.to.design (divRiots): web-only. Whether story.to.design now binds to existing Figma variables is [UNVERIFIED]: search found nothing either way, so check its docs before claiming "no variable binding".
- Builder.io: HTML-to-Figma capture plus design-token mapping by CSS variable name.
  https://www.builder.io/c/docs/mapping-design-tokens
- Gap still holds: no tool found does multi-platform source → normalized spec → per-mode diff against an existing component's bound variables → apply or report.

== 5. VISUAL RENDERING == [unchanged]

- Web: synthesize HTML/CSS, with an optional Storybook or URL iframe.
- Mobile: no browser runtime. Build a spec-to-Figma-frame approximation next to exportAsync of the real component, with an optional overlay of a snapshot PNG from swift-snapshot-testing, Paparazzi or Roborazzi.

== 6. ComponentSpec v0 / MappingRecommendation / ChangeSet == [unchanged]

- Schema is fine as drafted.
- Fix in the apply path: binding paints goes through figma.variables.setBoundVariableForPaint(paint, 'color', variable), then reassigning node.fills. node.setBoundVariable(field, variable) is for scalar fields.
- "add-mode" must check the plan cap (10 / 20 / unlimited) and suggest a separate collection.

== 7. STACK AND RISKS (updated) ==

Stack:
- React + Tailwind v4 + Vite single-file build
- parsing in a Web Worker
- @babel/parser + postcss for web
- tree-sitter for Swift/Kotlin, either pinned and verified or self-built
- DOMParser for Android XML
- culori
- hand-written unit normalizer

Risks:
- (a) The folder-picker spike, with zip upload as fallback.
- (b) Grammar ABI compatibility and bundle size of about 13 MB if inlined. Prefer lazy CDN loading as a documented exception.
- (c) The cross-file write restriction, solved with a ChangeSet export.
- (d) Mode caps of 10 / 20, or Enterprise extended collections for 5 brands.
- (e) The REST components endpoints only see published items.
- (f) The REST Variables API is Enterprise-only.
- (g) Mobile visuals are approximations without snapshots.
- (h) Theme resolution needs a per-project resolver config.

Still unverified, to spike before the build:
- webkitdirectory in the plugin iframe
- WASM in the main thread
- the iframe null origin
- a ui.html size cap
- web-tree-sitter 0.27 loading the tree-sitter-wasms 0.1.13 grammars
- story.to.design variable binding

## matching-rendering
CORRECTED BRIEF: "Code to Figma" plugin, core algorithms (verified 2026-12-24)

Tags: [OK] = checked against official docs. [FIXED] = the original claim was wrong, outdated or incomplete. [UNVERIFIED] = no official source found, so test it in a prototype before relying on it. Claims about algorithms or design choices (scoring weights, CIEDE2000 thresholds, the Hungarian algorithm, pixelmatch verdict thresholds) are design judgements, not facts. I left them as written.

Summary of the most important corrections:
- Mode limits are now published: Professional 10, Organization 20, Enterprise unlimited through extended collections.
- Extended collections (Enterprise only, Plugin API since Nov 2025) are a native multi-brand mechanism. They also allow overrides of a library collection from a consumer file, which weakens C1 on Enterprise.
- Code Connect now recommends template files. The per-framework APIs are labelled legacy. Mappings made in the Code Connect UI live in Figma, not in the repo.
- A colour binding needs `setBoundVariableForPaint`, not `node.setBoundVariable`.
- `setExplicitVariableModeForCollection` and `createVariable` take collection objects. Passing IDs is deprecated.
- Personal access tokens now expire after at most 90 days. REST rate limits changed on 2025-11-17 and now depend on plan and seat.
- `webkitdirectory` inside the plugin's null-origin iframe is not confirmed. Prototype it first.

====================================================================
0. PLATFORM CONSTRAINTS
====================================================================
C1. Writing variables
- [OK] Library (remote) variables are read-only in a consumer file. `setValueForMode` on an imported library variable fails with "Cannot write to internal and read-only node". Importing with `importVariableByKeyAsync` does not get around this.
  Sources: https://forum.figma.com/suggest-a-feature-11/please-enable-remote-updating-of-teamlibrary-variables-29594 and https://developers.figma.com/docs/plugins/api/api-errors
- [OK] So "Apply directly" to the base collections must run in the library file that owns them.
- [FIXED, new] Enterprise exception, extended collections:
  - `figma.variables.extendLibraryCollectionByKeyAsync(key, name)` creates an extension of a library collection inside the current file.
  - `setValueForMode` on an extended-collection mode stores an override.
  - Related API: `variableOverrides`, `removeOverrideForMode`, `mode.parentModeId`, `valuesByModeForCollectionAsync`.
  - Enterprise only. On other plans `extend()` throws "Cannot create extended collections outside of enterprise plan."
  Sources: https://developers.figma.com/docs/plugins/updates/2025/11/20/version-1-update-121 and https://developers.figma.com/docs/plugins/api/VariableCollection/
- [OK] Composed colour values (an alias plus opacity) cannot be written with `setValueForMode`. It throws "Composed color variable values are not supported". Detect these and skip them.

C2. Reading components and variables from other files
- [OK] Library variables:
  - Methods: `figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync()`, `getVariablesInLibraryCollectionAsync(key)`, then `figma.variables.importVariableByKeyAsync(key)`.
  - They only cover libraries the user has enabled for the current file. Plugins cannot enable libraries.
  - [FIXED, missing detail] The manifest must include `"permissions": ["teamlibrary"]`.
  - teamLibrary covers variables only. There is no Plugin API call that lists library components.
  Source: https://developers.figma.com/docs/plugins/api/figma-teamlibrary/
- [OK] (a) REST `GET /v1/files/:key/components` and `/component_sets`:
  - Tier 3 endpoints. They need the `library_content:read` scope.
  - They return PUBLISHED components only, and need a main-file key (not a branch key).
  - [FIXED, new] Personal access tokens now expire after at most 90 days (no more non-expiring tokens). The UI must handle expiry and re-entry.
  - [FIXED, new] Rate limits are per tier, seat and plan since 2025-11-17. Reading Starter-plan files is heavily restricted.
  - The broad `files:read` scope is deprecated in favour of granular scopes.
  - [OK] The manifest needs `networkAccess.allowedDomains: ["https://api.figma.com"]`.
  Sources: https://developers.figma.com/docs/rest-api/component-endpoints/ , https://developers.figma.com/docs/rest-api/rate-limits , https://developers.figma.com/docs/rest-api/changelog , https://developers.figma.com/docs/plugins/making-network-requests
- [OK] (b) The "Index this library" mode is still the right primary path.
  - [FIXED, sizing] `clientStorage` holds 5 MB per plugin. It is stored per machine and is not synced between users. Large indexes must be exportable JSON, or stored as pluginData in the library file.
  Source: https://developers.figma.com/docs/plugins/api/figma-clientStorage/
- [OK] (c) `importComponentByKeyAsync` and `importComponentSetByKeyAsync` work for PUBLISHED components only. The promise is rejected otherwise.
  Source: https://developers.figma.com/docs/plugins/api/figma/
- [OK] The REST Variables API is Enterprise only. GET needs scope `file_variables:read` and any org member. POST needs `file_variables:write` and a Full seat.
  Source: https://developers.figma.com/docs/rest-api/variables/

C3. Folder input
- [OK] The plugin UI is an iframe with a null origin. `showDirectoryPicker` reportedly returns nothing there, because Chromium blocks file pickers in cross-origin subframes.
- [UNVERIFIED] Whether `<input type="file" webkitdirectory>` works inside the plugin iframe. No source confirms it. Prototype it on day 1, in both the desktop app and the browser.
- Keep the fallbacks: drag-and-drop a .zip (fflate), or import the CLI's JSON spec.
Sources: https://developers.figma.com/docs/plugins/how-plugins-run and https://forum.figma.com/ask-the-community-7/file-system-access-api-for-plugins-57853

C4. Parsing
- No platform claims to check. The tree-sitter wasm size and the CLI split are design advice. Unchanged.

C5. Mode limits
- [FIXED] The official plan table:
  - Starter: a single mode (no extra modes).
  - Professional: up to 10 modes per collection.
  - Organization: up to 20 modes per collection.
  - Enterprise: unlimited modes through extended collections.
- [OK] Each collection holds at most 5,000 variables.
- [OK] `addMode` throws "in addMode: Limited to N modes only". Catch this error, in addition to checking `modes.length` first.
- [FIXED, recommendation] With 5 brand modes, an Enterprise customer should consider one parent collection plus one extended collection per brand, instead of brand modes. This is Figma's native multi-brand model. Detect the plan by catching the error from `extend()`.
Sources: https://help.figma.com/hc/en-us/articles/360040328273-Figma-plans-and-features , https://developers.figma.com/docs/plugins/api/VariableCollection/ , https://help.figma.com/hc/en-us/articles/15145852043927

====================================================================
1. COMPONENT MATCHING (only the corrections)
====================================================================
Step 1. Explicit mappings
- [FIXED] Code Connect:
  - Figma now recommends framework-agnostic TEMPLATE files (e.g. `Button.figma.ts` / `.figma.js`).
  - The per-framework APIs are labelled "legacy" but still supported: React `figma.connect(...)` in `*.figma.tsx`, HTML, SwiftUI (`FigmaConnect` structs), Compose (`@FigmaConnect(url=...)`). Parse both kinds.
  - [FIXED, new] Code Connect UI mappings are created inside Figma, via a GitHub integration, and are not in the repo. Reading them from a plugin is [UNVERIFIED]; the Figma MCP `get_code_connect_map` exposes them outside the plugin.
  - Plan requirement: Professional, Organization or Enterprise, with a Dev or Full seat. Professional allows one active library and one active framework.
  Source: https://developers.figma.com/docs/code-connect/
- [OK] `node.getDevResourcesAsync({includeChildren?})` exists and includes resources inherited from components and component sets. Restrictions by editor type or Dev Mode are not documented: [UNVERIFIED].
  Source: https://developers.figma.com/docs/plugins/api/properties/nodes-getdevresourcesasync/
- Step 4 write-back: writing Dev Resource links is fine. Writing Code Connect would mean generating template files in the repo, or a CLI publish. A plugin cannot do that.
- Steps 2–5 (normalization, scoring, Hungarian assignment, variant map) are design choices. No changes.

====================================================================
2. VALUE ↔ VARIABLE MATCHING (only the corrections)
====================================================================
2.1 Colour spaces
- [OK] `figma.root.documentColorProfile` returns `'LEGACY' | 'SRGB' | 'DISPLAY_P3'`. Plugin RGB values are interpreted in that profile. Treat LEGACY as sRGB, and warn about it.
Sources: https://developers.figma.com/docs/plugins/api/DocumentNode and https://developers.figma.com/docs/plugins/updates/2023/08/10/version-1-update-73/

2.2 Alias resolution
- [OK] `valuesByMode` does not resolve aliases.
- [FIXED, add] Also cross-check with `variable.resolveForConsumer(node)`. It returns the resolved value for a node and respects that node's explicit and inherited modes.
- [FIXED, add] For extended collections, read values with `valuesByModeForCollectionAsync(collection)`, which includes overrides. Plain `valuesByMode` would miss brand overrides.
- [OK] "New mode copies values": Figma copies the values of the FIRST (left-most) mode, which is not necessarily the default mode, into a new mode. Change the heuristic to compare against the left-most mode. The Plugin API docs do not say what `addMode` copies: [UNVERIFIED], test it.
Sources: https://developers.figma.com/docs/plugins/api/Variable/ and https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables

2.3 Candidate retrieval
- [OK] `codeSyntax` keys are `WEB`, `ANDROID`, `iOS`. Write them with `setVariableCodeSyntax(platform, value)`.
- [OK] All scope names in the brief exist: ALL_FILLS, FRAME_FILL, SHAPE_FILL, TEXT_FILL, STROKE_COLOR, CORNER_RADIUS, GAP, WIDTH_HEIGHT, FONT_SIZE, LINE_HEIGHT, LETTER_SPACING, FONT_WEIGHT, FONT_FAMILY.
- [FIXED, add] Other scopes to include: STROKE_FLOAT (border width), EFFECT_COLOR / EFFECT_FLOAT (shadows), OPACITY, FONT_STYLE, PARAGRAPH_SPACING, ALL_SCOPES.
- [UNVERIFIED] That GAP covers padding fields. The docs don't say. Accept GAP and ALL_SCOPES for padding.
- [OK] `hiddenFromPublishing` exists on variables and collections, and is local only.
Source: https://developers.figma.com/docs/plugins/api/VariableScope/

2.4 / 2.5 Tolerances and statuses
- Design choices. Unchanged.
- `getLocalTextStylesAsync` exists [OK].

2.6 Applying changes
- [FIXED] Rebinding:
  - Colour fills and strokes are bound on the PAINT: `figma.variables.setBoundVariableForPaint(paint, 'color', variable)`. Assign the returned paint back into `node.fills` / `node.strokes`.
  - Effects use `setBoundVariableForEffect`.
  - Use `node.setBoundVariable(field, variable)` only for numeric node fields (radius, padding, itemSpacing, width/height, etc.). Check the `VariableBindableNodeField` list.
- [FIXED] `createVariable(name, collectionObject, resolvedType)` takes the collection OBJECT, not an ID.
- [OK] `createVariableAlias(variable)` for aliasing to a primitive.
- [FIXED, nuance] `figma.commitUndo()` commits the actions so far as one undo checkpoint. It does not itself undo anything. Calling it before and after the batch makes the batch a separate undo step. Not documented: whether one Cmd+Z undoes everything for every operation type. Test it.
- [FIXED, add] In an Enterprise consumer file with an extended collection, "Apply directly" can write overrides to that extension (see C1). Everywhere else, apply in the owning library file.
Sources: https://developers.figma.com/docs/plugins/api/figma-variables/ and https://developers.figma.com/docs/plugins/api/figma/

2.7 Platform collection
- Still valid advice.
- [FIXED, add] On Enterprise, model brands as extended collections, and platforms as modes (or a separate collection). That avoids both 5×3 brand modes and the mode cap.

====================================================================
3. VISUAL RENDER / DIFF (only the corrections)
====================================================================
- [FIXED] `instance.setExplicitVariableModeForCollection(collectionObject, modeId)`: passing a collection ID is deprecated.
Source: https://developers.figma.com/docs/plugins/api/properties/ExplicitVariableModesMixin-setexplicitvariablemodeforcollection/
- [OK] `exportAsync` with ExportSettings returns a Uint8Array. `constraint {type:'SCALE'}` is standard ExportSettings.
- [UNVERIFIED] Tool claims I did not re-check: swift-snapshot-testing, Paparazzi, Roborazzi, Storybook test-runner, Chromatic, pixelmatch options (threshold, includeAA, alpha, diffColor). Note that Storybook now pushes its Vitest-based testing addon, so check whether test-runner is still the recommended screenshot route.
- Tier A/B/C ranking and the diff pipeline are design choices. Unchanged.
- [OK] A cross-origin iframe cannot be rasterized from the plugin UI, so Tier B is preview only. This is consistent with the null-origin iframe model.

====================================================================
4. CANVAS REPORT (only the corrections)
====================================================================
- [OK] `setPluginData` and `setSharedPluginData(namespace, key, value)` exist. Size limits could not be confirmed from the docs: [UNVERIFIED]. Store a compact JSON, and keep the full result as an exported file.
- [OK] Call `figma.loadFontAsync({family:'Inter', style:...})` before setting characters, fontSize or fontName.
- "Figma render (a live instance with explicit modes)" needs the component to be local or importable (published). See C2(c).

====================================================================
5. BUILD ORDER / RISKS (only the corrections)
====================================================================
- Add to P1: detect the plan and its capabilities.
  - Probe the mode cap by catching the `addMode` error.
  - Probe extended-collection support by catching the `extend()` error.
  - Check whether `teamlibrary` access works.
- Add to P3: parse Code Connect template files as well as the legacy files.
- Add a day-1 spike: confirm folder upload with `webkitdirectory` inside the plugin iframe.
- New risks:
  - Personal access tokens expire after at most 90 days.
  - REST rate limits depend on plan and seat.
  - Code Connect UI mappings are not in the repo.
  - Extended collections need different value reads (`valuesByModeForCollectionAsync`).
  - Composed-colour values cannot be written.
