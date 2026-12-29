# Test files for the Code → Figma plugin

Five components (Button, TextField, Card, Chip, Badge) written three times: `ios`, `android` and `web`.
Figma file: https://www.figma.com/design/rzi8NsF5LqFlOuuYDVUTGH/test

## How to test

1. Open the Figma file in the Figma desktop app.
2. Plugins → Development → Import plugin from manifest → choose `plugin/manifest.json`, then run it.
3. Open settings. Under Source code, choose the `ios`, `android` and `web` folders, one in each row.
4. Check the Figma modes are iOS, Android and Web, and the variable collection is **Platform**. Modes are optional, but the values below need them. No access token is needed.
5. Save settings, scan the components, then open one.

## What you should see

Everything matches except these ten values, which are different on purpose:

| Component | Mode | Value | Figma | Code |
| --- | --- | --- | --- | --- |
| Button | Android | Background | `#2563EB` | `#1A73E8` |
| Button | Android | Corner radius | 8 | 20 |
| Button | Android | Height | 44 | 48 |
| Button | Android | Side padding | 16 | 24 |
| Card | iOS | Corner radius | 12 | 16 |
| Card | Web | Side padding | 16 | 24 |
| Card | Web | Top and bottom padding | 16 | 24 |
| TextField | Web | Corner radius | 4 | 8 |
| TextField | Web | Height | 40 | 44 |
| Badge | Android | Height | 24 | 20 |

- Chip has no differences.
- Badge height has no variable yet, so the plugin suggests a new one.
- Card side and top/bottom padding share one variable, so fixing one fixes both.
- The iOS button has no pressed colour in code, so that cell shows no code value.
- "Match all to code" should bring every component to 0 differences.

## Not working in Figma yet

"Update variables" stops with "Updating a Figma branch is not available in the plugin yet". Nothing in the file is changed.
