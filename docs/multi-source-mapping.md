# Multi-source mapping: many code components → one Figma component, one mode each

Decision, 2026-12-29. This replaces two rows of approach.md §8 ("1 mode = 1 brand" and "platform values go in
extended collections"): **each code folder is represented by one Figma mode.**

## 1. The model

One **master** Figma component (e.g. `Button`) is linked to several code components: the iOS button, the Android
button, the web button, a button from a second website, or a second button from the same website. Each link points
at one Figma mode. The Figma component keeps one set of layer bindings; every bound variable holds one value per
mode, taken from that mode's code component.

```
Button (Figma master)
├─ iOS folder      · AcmeButton.swift  → mode "iOS"
├─ Android folder  · btn_primary.xml   → mode "Android"
├─ Web folder      · Button.tsx        → mode "Web"
└─ Web folder      · PromoButton.tsx   → mode "Web promo"
```

## 2. Rules

1. A **code source** is one picked folder / zip. There are three to start (iOS, Android, Web). More can be added,
   including several for the same platform. A source has a user-editable label.
2. A source has one mode. All its links use that mode unless a link sets its own.
3. One mode holds one value. Two links of a mapping may read the same mode and are both compared, but only a single
   folder that chose the mode can change its values; if several chose it, none can until each has its own mode.
4. Modes come from one chosen collection. The choice may be a base collection or an existing extended collection
   (an extended mode is still one Figma mode). A new mode can be created in a base collection only.
5. A mode is preselected only when its name matches the source label or platform name (case, space and
   punctuation insensitive). Never silently pick a brand mode or propose a new mode. **A mode is optional** (user,
   2026-12-29): a folder without one is compared with the collection's first mode and is in the report. It can
   change that mode only if no other folder reads it (rule 3).
6. A write only ever touches the link's own mode. There is no "all brands" scope in the UI any more.
7. A new mode is compared against the collection's first mode until it exists. On apply it is created and **every**
   variable of the collection gets the first mode's value explicitly (spike S3: what Figma copies is not reliable),
   and only then are the code values written.
8. One layer property has one variable for the whole mapping. If it is unbound, all links share one bind target or
   one new variable; each link then writes its own value into its own mode. Three platforms must never create three
   variables for the same property. A new variable is seeded with the current Figma value in every mode that has
   no code value.
9. Every discovered code component can be picked, including two with the same normalised name in one source.
   Grouping by name is only a suggestion.

## 3. Types

`src/shared/types.ts`
```ts
export type SourceId = string;                      // 'ios' | 'android' | 'web' | 'web-2' …
export interface CodeSourceInfo { readonly id: SourceId; readonly platform: Platform; readonly label: string }
```

`src/shared/spec.ts`
```ts
export type ModeChoice =
  | { readonly kind: 'existing'; readonly collectionId: string; readonly modeId: string }
  | { readonly kind: 'new'; readonly collectionId: string; readonly name: string };

export interface CodeComponentRef { readonly name: string; readonly file: string; readonly line: number }

export interface ComponentLink {
  readonly id: string;                              // unique in the mapping
  readonly sourceId: SourceId;
  readonly component: CodeComponentRef;
  readonly mode?: ModeChoice;                       // overrides the source's mode
  readonly variantMap: readonly VariantMapping[];   // filled once the Figma spec is loaded
}

export interface ComponentMapping {
  readonly id: string;
  readonly name: string;
  readonly selected: boolean;                       // included in the audit
  readonly figma?: FigmaComponentSummary;           // the master
  readonly figmaOrigin?: 'suggested' | 'manual';
  readonly confidence?: number;
  readonly links: readonly ComponentLink[];
}
```

- `ComponentPair` becomes the *derived* unit of audit work, one per valid link:
  `{ id: '<mappingId>/<linkId>', mappingId, linkId, sourceId, sourceLabel, component, platform, figma, confidence, variantMap, target }`.
- `CompareTarget` gains `readonly newMode?: { tempId: string; name: string }`. While it is set, `brandModeId` is the
  baseline (first) mode that values are read from, and writes go to `newMode.tempId`. Targets built by the UI always
  have scope `this-brand` for both dimensions and colours, and never set `createExtensionName`.
- `newMode.tempId` is deterministic per collection and name (`tmp:mode:<collectionId>:<slug>`), so links sharing a
  new mode create it once.
- `ChangeOp` gains `{ op: 'create-mode'; tempId; collectionId; name; copyFromModeId }`. Order: create-extension →
  create-mode → create-variable → writes → bind → code syntax.
- `ChangeSet.target` becomes `targets: readonly CompareTarget[]` (unique). Parsers still accept an old file with
  `target` and turn it into `targets: [target]`.

## 4. State

- `sources: readonly CodeSource[]` where `CodeSource = CodeSourceInfo & { state: SourceState }` replaces the
  platform-keyed record. `selectedKeys`, `pairs` and `target` are removed.
- `mappings: readonly ComponentMapping[]`, `modeCollectionId?: string`, `sourceModes: Record<SourceId, ModeChoice>`.
- Pure logic lives in `src/core/mapping/`: suggest mappings from the indexed sources, merge after a re-scan (keep
  manual choices, drop links whose component is gone), suggest masters, resolve a link's mode, validate, derive pairs.
- Edits on the Variables screen are kept per component until they are discarded or written.

## 5. Screens

Start → Settings → Scan → Components → Variables → Update → Report (replaced the six-step flow on 2026-12-29).

- **Settings.** Code folders, each with an optional Figma mode (including "New mode…"), the Figma files and the variable collection.
- **Components.** What the folders have in common and what is missing where, then one row per component and one column
  per folder; each cell changes the file.
- **Variables.** The Figma component and variant, a large preview of Figma and code, and one row per property with one
  column per mode. A cell points at a library variable (alias) or holds a typed value.
- **Create report.** From Components or Variables: places a detailed report on the canvas and changes no variable.
- **Update.** Writes the edits as one change set to a Figma branch, with an optional report. Simulated for now.

A second component of the same folder can still be linked in the model (section 2), but the new Components screen shows one
file per folder. Add the folder twice to compare two components of the same site.
