# Kumo UI Kit Generator (safe copy)

Built from cloudflare/kumo `packages/kumo-figma`, commit e300bc4 (MIT, see LICENSE), with component data from @cloudflare/kumo 2.22.0.

Changed from the original: it never deletes pages, layers or variables. It adds a "ui kit" page and a `kumo-colors` variable collection, and stops if a "ui kit" page already has content.

To run: Figma desktop > Plugins > Development > Import plugin from manifest, choose `manifest.json` here, then run it from Plugins > Development.

Colour fixes made after the first run (rebuilt, but not run again in Figma): badge colours, info text, primary and destructive button fills, dark brand blue. Fixed by hand in the Figma file only, so a new run would need them again: Text "success" colour, Tabs highlight position, Select and Input fields that stretch.
