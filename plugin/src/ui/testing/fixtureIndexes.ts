// Platform indexes built by the real indexer from /fixtures (acme-ios, acme-android, acme-web).
// Generated once from buildPlatformIndex output; used by fakeWorkflow, stories and tests.
import type { PlatformIndex } from '../../shared/types';

export const FIXTURE_IOS: PlatformIndex = {
  platform: "ios",
  rootLabel: "acme-ios",
  fileCount: 5,
  stacks: ["swiftui", "uikit"],
  components: [
    {
      ...{"name": "AcmeButton", "key": "button", "platform": "ios", "stack": "swiftui", "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 3, "variantHints": ["style=primary", "style=secondary", "style=tertiary", "size=sm", "size=md", "size=lg"], "tokenRefs": ["Font.system", "Spacing.lg", "Color.white", "Color.brandPrimary", "Radius.md"]},
      spec: {
        "platform": "ios", "componentName": "AcmeButton", "file": "Sources/DesignSystem/Components/AcmeButton.swift", "variantProps": [{"name": "style", "values": ["primary", "secondary", "tertiary"], "defaultValue": "primary"}, {"name": "size", "values": ["sm", "md", "lg"], "defaultValue": "md"}],
        props: [
          {"field": "font-size", "state": "default", "raw": ".font(.system(size: 17, weight: .semibold))", "value": {"type": "number", "value": 17, "unit": "px"}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 12, "confidence": 0.9},
          {"field": "font-weight", "state": "default", "raw": ".font(.system(size: 17, weight: .semibold))", "value": {"type": "number", "value": 600, "unit": "none"}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 12, "confidence": 0.9},
          {"field": "font-family", "state": "default", "raw": ".font(.system(size: 17, weight: .semibold))", "value": {"type": "string", "value": "SF Pro"}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 12, "confidence": 0.9},
          {"field": "padding-x", "state": "default", "raw": ".padding(.horizontal, Spacing.lg)", "tokenRef": "Spacing.lg", "value": {"type": "number", "value": 20, "unit": "px"}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 13, "confidence": 1},
          {"field": "height", "state": "default", "raw": ".frame(height: 48)", "value": {"type": "number", "value": 48, "unit": "px"}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 14, "confidence": 1},
          {"field": "foreground", "state": "default", "raw": ".foregroundColor(.white)", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 15, "confidence": 1},
          {"field": "background", "state": "default", "raw": ".background(Color.brandPrimary)", "tokenRef": "Color.brandPrimary", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 16, "confidence": 1},
          {"field": "radius", "state": "default", "raw": ".cornerRadius(Radius.md)", "tokenRef": "Radius.md", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "Sources/DesignSystem/Components/AcmeButton.swift", "line": 17, "confidence": 1},
        ],
      },
    },
    {
      ...{"name": "Chip", "key": "chip", "platform": "ios", "stack": "swiftui", "file": "Sources/DesignSystem/Components/Chip.swift", "line": 3, "variantHints": ["variant=filter", "variant=input", "variant=selected"], "tokenRefs": ["Spacing.sm", "Color(\"Surface\")"]},
      spec: {
        "platform": "ios", "componentName": "Chip", "file": "Sources/DesignSystem/Components/Chip.swift", "variantProps": [{"name": "variant", "values": ["filter", "input", "selected"]}],
        props: [
          {"field": "padding-x", "state": "default", "raw": ".padding(.horizontal, Spacing.sm)", "tokenRef": "Spacing.sm", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "Sources/DesignSystem/Components/Chip.swift", "line": 7, "confidence": 1},
          {"field": "height", "state": "default", "raw": ".frame(height: 32)", "value": {"type": "number", "value": 32, "unit": "px"}, "file": "Sources/DesignSystem/Components/Chip.swift", "line": 7, "confidence": 1},
          {"field": "background", "state": "default", "raw": ".background(Color(\"Surface\"))", "tokenRef": "Surface", "file": "Sources/DesignSystem/Components/Chip.swift", "line": 8, "confidence": 1},
          {"field": "radius", "state": "default", "raw": ".clipShape(Capsule())", "value": {"type": "number", "value": 16, "unit": "px"}, "file": "Sources/DesignSystem/Components/Chip.swift", "line": 8, "confidence": 0.8},
        ],
      },
    },
    {
      ...{"name": "TextFieldView", "key": "textfield", "platform": "ios", "stack": "uikit", "file": "Sources/DesignSystem/Components/LegacyTextField.swift", "line": 3, "variantHints": [], "tokenRefs": ["UIColor(named: \"Surface\")"]},
      spec: {
        "platform": "ios", "componentName": "TextFieldView", "file": "Sources/DesignSystem/Components/LegacyTextField.swift", "variantProps": [],
        props: [
          {"field": "radius", "state": "default", "raw": "layer.cornerRadius = 8", "value": {"type": "number", "value": 8, "unit": "px"}, "file": "Sources/DesignSystem/Components/LegacyTextField.swift", "line": 6, "confidence": 1},
          {"field": "background", "state": "default", "raw": "backgroundColor = UIColor(named: \"Surface\")", "tokenRef": "Surface", "file": "Sources/DesignSystem/Components/LegacyTextField.swift", "line": 7, "confidence": 1},
          {"field": "height", "state": "default", "raw": "heightAnchor.constraint(equalToConstant: 44)", "value": {"type": "number", "value": 44, "unit": "px"}, "file": "Sources/DesignSystem/Components/LegacyTextField.swift", "line": 8, "confidence": 1},
        ],
      },
    },
  ],
  tokens: [
    {"name": "Primary", "platform": "ios", "kind": "color", "rawValue": "{\"color-space\":\"srgb\",\"components\":{\"red\":\"0x1F\",\"green\":\"0x5E\",\"blue\":\"0xFF\",\"alpha\":\"1.000\"}}", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}, "file": "Assets.xcassets/Primary.colorset/Contents.json", "line": 2, "qualifiers": [], "source": "xcassets"},
    {"name": "Primary", "platform": "ios", "kind": "color", "rawValue": "{\"color-space\":\"display-p3\",\"components\":{\"red\":\"0.400\",\"green\":\"0.560\",\"blue\":\"1.000\",\"alpha\":\"1.000\"}}", "value": {"type": "color", "r": 0.3511, "g": 0.5655, "b": 1, "a": 1}, "file": "Assets.xcassets/Primary.colorset/Contents.json", "line": 3, "qualifiers": ["dark"], "source": "xcassets"},
    {"name": "Spacing.sm", "platform": "ios", "kind": "dimension", "rawValue": "12", "value": {"type": "number", "value": 12, "unit": "pt"}, "file": "Sources/DesignSystem/Tokens/Tokens.swift", "line": 4, "qualifiers": [], "source": "swift"},
    {"name": "Spacing.md", "platform": "ios", "kind": "dimension", "rawValue": "16", "value": {"type": "number", "value": 16, "unit": "pt"}, "file": "Sources/DesignSystem/Tokens/Tokens.swift", "line": 5, "qualifiers": [], "source": "swift"},
    {"name": "Spacing.lg", "platform": "ios", "kind": "dimension", "rawValue": "20", "value": {"type": "number", "value": 20, "unit": "pt"}, "file": "Sources/DesignSystem/Tokens/Tokens.swift", "line": 6, "qualifiers": [], "source": "swift"},
    {"name": "Radius.md", "platform": "ios", "kind": "dimension", "rawValue": "12", "value": {"type": "number", "value": 12, "unit": "pt"}, "file": "Sources/DesignSystem/Tokens/Tokens.swift", "line": 10, "qualifiers": [], "source": "swift"},
    {"name": "Color.brandPrimary", "platform": "ios", "kind": "color", "rawValue": "Color(\"Primary\")", "value": {"type": "alias", "ref": "Primary"}, "file": "Sources/DesignSystem/Tokens/Tokens.swift", "line": 14, "qualifiers": [], "source": "swift"},
  ],
  tokenFiles: [{"path": "Assets.xcassets/Primary.colorset/Contents.json", "format": "xcassets", "count": 2}, {"path": "Sources/DesignSystem/Tokens/Tokens.swift", "format": "swift", "count": 5}],
  issues: [],
};

export const FIXTURE_ANDROID: PlatformIndex = {
  platform: "android",
  rootLabel: "acme-android",
  fileCount: 8,
  stacks: ["android-xml"],
  components: [
    {
      ...{"name": "btn_primary", "key": "button", "platform": "android", "stack": "android-xml", "file": "designsystem/src/main/res/layout/btn_primary.xml", "line": 2, "variantHints": [], "tokenRefs": ["@style/Widget.Acme.Button", "@dimen/button_height", "@dimen/space_lg", "@color/on_primary", "@color/button_bg", "@dimen/radius_md"]},
      spec: {
        "platform": "android", "componentName": "btn_primary", "file": "designsystem/src/main/res/layout/btn_primary.xml", "variantProps": [],
        props: [
          {"field": "min-height", "state": "default", "raw": "@dimen/button_height", "tokenRef": "@dimen/button_height", "value": {"type": "number", "value": 48, "unit": "px"}, "file": "designsystem/src/main/res/values/styles.xml", "line": 4, "confidence": 1},
          {"field": "height", "state": "default", "raw": "@dimen/button_height", "tokenRef": "@dimen/button_height", "value": {"type": "number", "value": 48, "unit": "px"}, "file": "designsystem/src/main/res/layout/btn_primary.xml", "line": 6, "confidence": 1},
          {"field": "padding-x", "state": "default", "raw": "@dimen/space_lg", "tokenRef": "@dimen/space_lg", "value": {"type": "number", "value": 20, "unit": "px"}, "file": "designsystem/src/main/res/layout/btn_primary.xml", "line": 7, "confidence": 1},
          {"field": "foreground", "state": "default", "raw": "@color/on_primary", "tokenRef": "@color/on_primary", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "designsystem/src/main/res/layout/btn_primary.xml", "line": 8, "confidence": 1},
          {"field": "radius", "state": "default", "raw": "@dimen/radius_md", "tokenRef": "@dimen/radius_md", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "designsystem/src/main/res/layout/btn_primary.xml", "line": 10, "confidence": 1},
          {"field": "background", "state": "disabled", "raw": "@color/disabled", "tokenRef": "@color/disabled", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 0.3804}, "file": "designsystem/src/main/res/color/button_bg.xml", "line": 3, "confidence": 1},
          {"field": "background", "state": "pressed", "raw": "@color/primary_pressed", "tokenRef": "@color/primary_pressed", "value": {"type": "color", "r": 0.0902, "g": 0.2824, "b": 0.8, "a": 1}, "file": "designsystem/src/main/res/color/button_bg.xml", "line": 4, "confidence": 1},
          {"field": "background", "state": "default", "raw": "@color/primary", "tokenRef": "@color/primary", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}, "file": "designsystem/src/main/res/color/button_bg.xml", "line": 5, "confidence": 1},
        ],
      },
    },
    {
      ...{"name": "chip", "key": "chip", "platform": "android", "stack": "android-xml", "file": "designsystem/src/main/res/layout/chip.xml", "line": 2, "variantHints": [], "tokenRefs": ["?attr/colorOnSurface"]},
      spec: {
        "platform": "android", "componentName": "chip", "file": "designsystem/src/main/res/layout/chip.xml", "variantProps": [],
        props: [
          {"field": "height", "state": "default", "raw": "32dp", "value": {"type": "number", "value": 32, "unit": "px"}, "file": "designsystem/src/main/res/layout/chip.xml", "line": 3, "confidence": 1},
          {"field": "foreground", "state": "default", "raw": "?attr/colorOnSurface", "tokenRef": "?attr/colorOnSurface", "file": "designsystem/src/main/res/layout/chip.xml", "line": 4, "confidence": 1},
        ],
      },
    },
    {
      ...{"name": "text_field", "key": "textfield", "platform": "android", "stack": "android-xml", "file": "designsystem/src/main/res/layout/text_field.xml", "line": 2, "variantHints": [], "tokenRefs": ["@color/on_surface"]},
      spec: {
        "platform": "android", "componentName": "text_field", "file": "designsystem/src/main/res/layout/text_field.xml", "variantProps": [],
        props: [
          {"field": "height", "state": "default", "raw": "56dp", "value": {"type": "number", "value": 56, "unit": "px"}, "file": "designsystem/src/main/res/layout/text_field.xml", "line": 3, "confidence": 1},
          {"field": "background", "state": "default", "raw": "@drawable/field_bg", "tokenRef": "@drawable/field_bg", "file": "designsystem/src/main/res/layout/text_field.xml", "line": 4, "confidence": 1},
          {"field": "foreground", "state": "default", "raw": "@color/on_surface", "tokenRef": "@color/on_surface", "value": {"type": "color", "r": 0.0941, "g": 0.0941, "b": 0.1059, "a": 1}, "file": "designsystem/src/main/res/layout/text_field.xml", "line": 4, "confidence": 1},
        ],
      },
    },
    {
      ...{"name": "Button", "key": "button", "platform": "android", "stack": "android-xml", "file": "designsystem/src/main/res/values/styles.xml", "line": 3, "variantHints": [], "tokenRefs": ["@style/Widget.Material3.Button", "@dimen/button_height", "@dimen/radius_md"]},
      spec: {
        "platform": "android", "componentName": "Button", "file": "designsystem/src/main/res/values/styles.xml", "variantProps": [],
        props: [
          {"field": "min-height", "state": "default", "raw": "@dimen/button_height", "tokenRef": "@dimen/button_height", "value": {"type": "number", "value": 48, "unit": "px"}, "file": "designsystem/src/main/res/values/styles.xml", "line": 4, "confidence": 1},
          {"field": "radius", "state": "default", "raw": "@dimen/radius_md", "tokenRef": "@dimen/radius_md", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "designsystem/src/main/res/values/styles.xml", "line": 5, "confidence": 1},
        ],
      },
    },
  ],
  tokens: [
    {"name": "primary", "platform": "android", "file": "designsystem/src/main/res/values/colors.xml", "line": 3, "qualifiers": [], "kind": "color", "source": "android-colors", "rawValue": "#FF1F5EFF", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}},
    {"name": "primary_pressed", "platform": "android", "file": "designsystem/src/main/res/values/colors.xml", "line": 4, "qualifiers": [], "kind": "color", "source": "android-colors", "rawValue": "#FF1748CC", "value": {"type": "color", "r": 0.0902, "g": 0.2824, "b": 0.8, "a": 1}},
    {"name": "on_primary", "platform": "android", "file": "designsystem/src/main/res/values/colors.xml", "line": 5, "qualifiers": [], "kind": "color", "source": "android-colors", "rawValue": "#FFFFFF", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}},
    {"name": "on_surface", "platform": "android", "file": "designsystem/src/main/res/values/colors.xml", "line": 6, "qualifiers": [], "kind": "color", "source": "android-colors", "rawValue": "#18181B", "value": {"type": "color", "r": 0.0941, "g": 0.0941, "b": 0.1059, "a": 1}},
    {"name": "disabled", "platform": "android", "file": "designsystem/src/main/res/values/colors.xml", "line": 7, "qualifiers": [], "kind": "color", "source": "android-colors", "rawValue": "#611F5EFF", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 0.3804}},
    {"name": "brand_link", "platform": "android", "file": "designsystem/src/main/res/values/colors.xml", "line": 8, "qualifiers": [], "kind": "color", "source": "android-colors", "rawValue": "@color/primary", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}},
    {"name": "button_height", "platform": "android", "file": "designsystem/src/main/res/values/dimens.xml", "line": 3, "qualifiers": [], "kind": "dimension", "source": "android-dimens", "rawValue": "48dp", "value": {"type": "number", "value": 48, "unit": "dp"}},
    {"name": "space_lg", "platform": "android", "file": "designsystem/src/main/res/values/dimens.xml", "line": 4, "qualifiers": [], "kind": "dimension", "source": "android-dimens", "rawValue": "20dp", "value": {"type": "number", "value": 20, "unit": "dp"}},
    {"name": "radius_md", "platform": "android", "file": "designsystem/src/main/res/values/dimens.xml", "line": 5, "qualifiers": [], "kind": "dimension", "source": "android-dimens", "rawValue": "12dp", "value": {"type": "number", "value": 12, "unit": "dp"}},
    {"name": "text_body", "platform": "android", "file": "designsystem/src/main/res/values/dimens.xml", "line": 6, "qualifiers": [], "kind": "dimension", "source": "android-dimens", "rawValue": "16sp", "value": {"type": "number", "value": 16, "unit": "sp"}},
    {"name": "Widget.Acme.Button", "platform": "android", "file": "designsystem/src/main/res/values/styles.xml", "line": 3, "qualifiers": [], "kind": "other", "source": "android-styles", "rawValue": "Widget.Material3.Button", "value": {"type": "string", "value": "Widget.Material3.Button"}},
    {"name": "primary", "platform": "android", "file": "designsystem/src/main/res/values-night/colors.xml", "line": 3, "qualifiers": ["night"], "kind": "color", "source": "android-colors", "rawValue": "#FF6690FF", "value": {"type": "color", "r": 0.4, "g": 0.5647, "b": 1, "a": 1}},
  ],
  tokenFiles: [{"path": "designsystem/src/main/res/values/colors.xml", "format": "android-colors", "count": 6}, {"path": "designsystem/src/main/res/values/dimens.xml", "format": "android-dimens", "count": 4}, {"path": "designsystem/src/main/res/values/styles.xml", "format": "android-styles", "count": 1}, {"path": "designsystem/src/main/res/values-night/colors.xml", "format": "android-colors", "count": 1}],
  issues: [],
};

export const FIXTURE_WEB: PlatformIndex = {
  platform: "web",
  rootLabel: "acme-web",
  fileCount: 4,
  stacks: ["react", "tailwind", "css"],
  components: [
    {
      ...{"name": "Button", "key": "button", "platform": "web", "stack": "react", "file": "packages/ui/src/components/Button.tsx", "line": 12, "variantHints": ["variant=primary", "variant=secondary", "variant=tertiary", "size=sm", "size=md", "size=lg"], "tokenRefs": ["font-semibold", "bg-brand-primary", "text-white", "bg-surface", "text-fg", "border", "border-line", "text-brand-primary", "h-9", "px-3", "rounded-md", "h-11", "px-4", "rounded-lg", "h-12", "px-5"]},
      spec: {
        "platform": "web", "componentName": "Button", "file": "packages/ui/src/components/Button.tsx", "variantProps": [{"name": "variant", "values": ["primary", "secondary", "tertiary"], "defaultValue": "primary"}, {"name": "size", "values": ["sm", "md", "lg"], "defaultValue": "md"}],
        props: [
          {"field": "font-weight", "state": "default", "raw": "font-semibold", "value": {"type": "number", "value": 600, "unit": "none"}, "file": "packages/ui/src/components/Button.tsx", "line": 4, "confidence": 1},
          {"field": "background", "state": "default", "variant": {"variant": "primary"}, "raw": "bg-brand-primary", "tokenRef": "--color-brand-primary", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}, "file": "packages/ui/src/components/Button.tsx", "line": 6, "confidence": 1},
          {"field": "foreground", "state": "default", "variant": {"variant": "primary"}, "raw": "text-white", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "packages/ui/src/components/Button.tsx", "line": 6, "confidence": 1},
          {"field": "background", "state": "default", "variant": {"variant": "secondary"}, "raw": "bg-surface", "tokenRef": "--color-surface", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "packages/ui/src/components/Button.tsx", "line": 6, "confidence": 1},
          {"field": "foreground", "state": "default", "variant": {"variant": "secondary"}, "raw": "text-fg", "tokenRef": "--color-fg", "value": {"type": "color", "r": 0.0941, "g": 0.0941, "b": 0.1059, "a": 1}, "file": "packages/ui/src/components/Button.tsx", "line": 6, "confidence": 1},
          {"field": "border-width", "state": "default", "variant": {"variant": "secondary"}, "raw": "border", "value": {"type": "number", "value": 1, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 6, "confidence": 1},
          {"field": "border-color", "state": "default", "variant": {"variant": "secondary"}, "raw": "border-line", "tokenRef": "--color-line", "value": {"type": "color", "r": 0.8944, "g": 0.8945, "b": 0.9062, "a": 1}, "file": "packages/ui/src/components/Button.tsx", "line": 6, "confidence": 1},
          {"field": "foreground", "state": "default", "variant": {"variant": "tertiary"}, "raw": "text-brand-primary", "tokenRef": "--color-brand-primary", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}, "file": "packages/ui/src/components/Button.tsx", "line": 6, "confidence": 1},
          {"field": "height", "state": "default", "variant": {"size": "sm"}, "raw": "h-9", "value": {"type": "number", "value": 36, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "padding-x", "state": "default", "variant": {"size": "sm"}, "raw": "px-3", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "radius", "state": "default", "variant": {"size": "sm"}, "raw": "rounded-md", "value": {"type": "number", "value": 6, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "height", "state": "default", "variant": {"size": "md"}, "raw": "h-11", "value": {"type": "number", "value": 44, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "padding-x", "state": "default", "variant": {"size": "md"}, "raw": "px-4", "value": {"type": "number", "value": 16, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "radius", "state": "default", "variant": {"size": "md"}, "raw": "rounded-lg", "tokenRef": "--radius-lg", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "height", "state": "default", "variant": {"size": "lg"}, "raw": "h-12", "value": {"type": "number", "value": 48, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "padding-x", "state": "default", "variant": {"size": "lg"}, "raw": "px-5", "value": {"type": "number", "value": 20, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
          {"field": "radius", "state": "default", "variant": {"size": "lg"}, "raw": "rounded-lg", "tokenRef": "--radius-lg", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/components/Button.tsx", "line": 7, "confidence": 1},
        ],
      },
    },
    {
      ...{"name": "Chip", "key": "chip", "platform": "web", "stack": "react", "file": "packages/ui/src/components/Chip.tsx", "line": 1, "variantHints": [], "tokenRefs": ["h-8", "px-3", "rounded-full", "bg-brand-primary", "text-white", "bg-surface"]},
      spec: {
        "platform": "web", "componentName": "Chip", "file": "packages/ui/src/components/Chip.tsx", "variantProps": [],
        props: [
          {"field": "height", "state": "selected", "raw": "h-8", "value": {"type": "number", "value": 32, "unit": "px"}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 1},
          {"field": "padding-x", "state": "selected", "raw": "px-3", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 1},
          {"field": "radius", "state": "selected", "raw": "rounded-full", "value": {"type": "number", "value": 16, "unit": "px"}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 0.8},
          {"field": "background", "state": "selected", "raw": "bg-brand-primary", "tokenRef": "--color-brand-primary", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 1},
          {"field": "foreground", "state": "selected", "raw": "text-white", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 1},
          {"field": "height", "state": "default", "raw": "h-8", "value": {"type": "number", "value": 32, "unit": "px"}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 1},
          {"field": "padding-x", "state": "default", "raw": "px-3", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 1},
          {"field": "radius", "state": "default", "raw": "rounded-full", "value": {"type": "number", "value": 16, "unit": "px"}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 0.8},
          {"field": "background", "state": "default", "raw": "bg-surface", "tokenRef": "--color-surface", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "packages/ui/src/components/Chip.tsx", "line": 2, "confidence": 1},
        ],
      },
    },
    {
      ...{"name": "Input", "key": "textfield", "platform": "web", "stack": "react", "file": "packages/ui/src/components/Input.tsx", "line": 2, "variantHints": [], "tokenRefs": ["h-11", "px-3", "rounded-lg", "border", "border-line", "var(--color-surface)"]},
      spec: {
        "platform": "web", "componentName": "Input", "file": "packages/ui/src/components/Input.tsx", "variantProps": [],
        props: [
          {"field": "height", "state": "default", "raw": "h-11", "value": {"type": "number", "value": 44, "unit": "px"}, "file": "packages/ui/src/components/Input.tsx", "line": 3, "confidence": 1},
          {"field": "padding-x", "state": "default", "raw": "px-3", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/components/Input.tsx", "line": 3, "confidence": 1},
          {"field": "radius", "state": "default", "raw": "rounded-lg", "tokenRef": "--radius-lg", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/components/Input.tsx", "line": 3, "confidence": 1},
          {"field": "border-width", "state": "default", "raw": "border", "value": {"type": "number", "value": 1, "unit": "px"}, "file": "packages/ui/src/components/Input.tsx", "line": 3, "confidence": 1},
          {"field": "border-color", "state": "default", "raw": "border-line", "tokenRef": "--color-line", "value": {"type": "color", "r": 0.8944, "g": 0.8945, "b": 0.9062, "a": 1}, "file": "packages/ui/src/components/Input.tsx", "line": 3, "confidence": 1},
          {"field": "background", "state": "default", "raw": "bg-[var(--color-surface)]", "tokenRef": "--color-surface", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "packages/ui/src/components/Input.tsx", "line": 3, "confidence": 1},
        ],
      },
    },
  ],
  tokens: [
    {"name": "--color-brand-primary", "platform": "web", "kind": "color", "rawValue": "#1f5eff", "value": {"type": "color", "r": 0.1216, "g": 0.3686, "b": 1, "a": 1}, "file": "packages/ui/src/styles/theme.css", "line": 4, "qualifiers": [], "source": "tailwind-v4-theme"},
    {"name": "--color-surface", "platform": "web", "kind": "color", "rawValue": "#ffffff", "value": {"type": "color", "r": 1, "g": 1, "b": 1, "a": 1}, "file": "packages/ui/src/styles/theme.css", "line": 5, "qualifiers": [], "source": "tailwind-v4-theme"},
    {"name": "--color-fg", "platform": "web", "kind": "color", "rawValue": "#18181b", "value": {"type": "color", "r": 0.0941, "g": 0.0941, "b": 0.1059, "a": 1}, "file": "packages/ui/src/styles/theme.css", "line": 6, "qualifiers": [], "source": "tailwind-v4-theme"},
    {"name": "--color-line", "platform": "web", "kind": "color", "rawValue": "oklch(92% 0.004 286)", "value": {"type": "color", "r": 0.8944, "g": 0.8945, "b": 0.9062, "a": 1}, "file": "packages/ui/src/styles/theme.css", "line": 7, "qualifiers": [], "source": "tailwind-v4-theme"},
    {"name": "--radius-lg", "platform": "web", "kind": "dimension", "rawValue": "12px", "value": {"type": "number", "value": 12, "unit": "px"}, "file": "packages/ui/src/styles/theme.css", "line": 8, "qualifiers": [], "source": "tailwind-v4-theme"},
    {"name": "--color-brand-primary", "platform": "web", "kind": "color", "rawValue": "#6690ff", "value": {"type": "color", "r": 0.4, "g": 0.5647, "b": 1, "a": 1}, "file": "packages/ui/src/styles/theme.css", "line": 12, "qualifiers": ["dark"], "source": "css-vars"},
    {"name": "--color-surface", "platform": "web", "kind": "color", "rawValue": "#18181b", "value": {"type": "color", "r": 0.0941, "g": 0.0941, "b": 0.1059, "a": 1}, "file": "packages/ui/src/styles/theme.css", "line": 13, "qualifiers": ["dark"], "source": "css-vars"},
  ],
  tokenFiles: [{"path": "packages/ui/src/styles/theme.css", "format": "tailwind-v4-theme", "count": 5}, {"path": "packages/ui/src/styles/theme.css", "format": "css-vars", "count": 2}],
  issues: [],
};

export const FIXTURE_INDEXES: readonly PlatformIndex[] = [FIXTURE_IOS, FIXTURE_ANDROID, FIXTURE_WEB];
