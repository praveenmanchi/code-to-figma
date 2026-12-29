// Dev-only sample code: four small folders whose values differ from demoCatalog in the places the designs show.
import type { Platform } from '../../shared/types';

type Files = Readonly<Record<string, string>>;

export interface SampleFolder {
  readonly platform: Platform;
  /** Set for folders besides the three default ones. */
  readonly label?: string;
  readonly files: readonly File[];
}

const swiftView = (name: string, body: string): string => `import SwiftUI

struct ${name}: View {
    let title: String
    var body: some View {
        Text(title)
${body.split('\n').map((l) => `            ${l}`).join('\n')}
    }
}
`;

const colorset = (hex: string): string => {
  const part = (at: number): string => `0x${hex.slice(at, at + 2)}`;
  return JSON.stringify({ colors: [{ idiom: 'universal', color: { 'color-space': 'srgb', components: { red: part(1), green: part(3), blue: part(5), alpha: '1.000' } } }], info: { author: 'xcode', version: 1 } });
};

const swiftBox = (size: number, padding: number, height: number, text: string, fill: string, radius: number): string =>
  [`.font(.system(size: ${size}, weight: .semibold))`, `.padding(.horizontal, ${padding})`, `.frame(height: ${height})`, `.foregroundColor(Color("${text}"))`, `.background(Color("${fill}"))`, `.cornerRadius(${radius})`].join('\n');

const IOS: Files = {
  'Assets.xcassets/Primary.colorset/Contents.json': colorset('#1F5EFF'),
  'Assets.xcassets/OnPrimary.colorset/Contents.json': colorset('#FFFFFF'),
  'Assets.xcassets/Ink.colorset/Contents.json': colorset('#171717'),
  'Assets.xcassets/Fill.colorset/Contents.json': colorset('#F3F3F3'),
  'Assets.xcassets/Success.colorset/Contents.json': colorset('#16803C'),
  'Components/AcmeButton.swift': swiftView('AcmeButton', swiftBox(17, 16, 48, 'OnPrimary', 'Primary', 12)),
  'Components/AcmeChip.swift': swiftView('AcmeChip', swiftBox(14, 12, 32, 'Ink', 'Fill', 16)),
  'Components/AcmeTextField.swift': swiftView('AcmeTextField', swiftBox(17, 12, 44, 'Ink', 'OnPrimary', 10)),
  'Components/AcmeCard.swift': swiftView('AcmeCard', swiftBox(17, 16, 120, 'Ink', 'OnPrimary', 16)),
  'Components/AcmeBadge.swift': swiftView('AcmeBadge', swiftBox(12, 8, 24, 'OnPrimary', 'Success', 12)),
  'Components/AcmeSwitch.swift': swiftView('AcmeSwitch', swiftBox(12, 0, 31, 'OnPrimary', 'Primary', 16)),
};

const XML = '<?xml version="1.0" encoding="utf-8"?>\n';
const androidView = (view: string, fill: string, text: string, height: number, padding: number, radius: number, size: number): string => `${XML}<${view} xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="wrap_content"
    android:layout_height="${height}dp"
    android:paddingHorizontal="${padding}dp"
    android:textSize="${size}sp"
    android:textColor="@color/${text}"
    app:backgroundTint="@color/${fill}"
    app:cornerRadius="${radius}dp" />
`;
const MATERIAL_BUTTON = 'com.google.android.material.button.MaterialButton';

const ANDROID: Files = {
  'res/values/colors.xml': `${XML}<resources>
    <color name="primary">#1A73E8</color>
    <color name="primary_pressed">#1A4FD9</color>
    <color name="on_primary">#FFFFFF</color>
    <color name="ink">#171717</color>
    <color name="fill">#F3F3F3</color>
    <color name="success">#16803C</color>
</resources>
`,
  'res/color/button_bg.xml': `${XML}<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true" android:color="@color/primary_pressed" />
    <item android:color="@color/primary" />
</selector>
`,
  'res/layout/btn_primary.xml': androidView(MATERIAL_BUTTON, 'button_bg', 'on_primary', 48, 24, 20, 14),
  'res/layout/chip.xml': androidView('com.google.android.material.chip.Chip', 'fill', 'ink', 32, 12, 8, 14),
  'res/layout/text_field.xml': androidView('com.google.android.material.textfield.TextInputEditText', 'on_primary', 'ink', 56, 16, 4, 16),
  'res/layout/card.xml': androidView('com.google.android.material.card.MaterialCardView', 'on_primary', 'ink', 120, 16, 12, 16),
  'res/layout/switch.xml': androidView('com.google.android.material.switchmaterial.SwitchMaterial', 'primary', 'on_primary', 32, 0, 16, 14),
};

const reactPart = (name: string, tag: string, classes: string): string => `export function ${name}(props: { label: string }) {
  return <${tag} className="${classes}">{props.label}</${tag}>;
}
`;

const WEB: Files = {
  'styles/theme.css': `@import "tailwindcss";

@theme {
  --color-primary: #0066ff;
  --color-primary-pressed: #0052cc;
  --color-ink: #171717;
  --color-fill: #f3f3f3;
  --color-success: #16803c;
}
`,
  'components/Button.tsx': `import { cva } from 'class-variance-authority';

const button = cva('inline-flex items-center font-semibold text-sm rounded-[8px]', {
  variants: {
    style: { primary: 'bg-primary active:bg-primary-pressed text-white', secondary: 'bg-white text-ink' },
    size: { medium: 'h-10 px-4', small: 'h-8 px-3' },
  },
  defaultVariants: { style: 'primary', size: 'medium' },
});

export function Button({ style, size, ...props }: { style?: 'primary' | 'secondary'; size?: 'medium' | 'small'; children: string }) {
  return <button className={button({ style, size })} {...props} />;
}
`,
  'components/Chip.tsx': reactPart('Chip', 'span', 'h-8 px-3 rounded-[16px] bg-fill text-ink text-sm'),
  'components/TextField.tsx': reactPart('TextField', 'div', 'h-11 px-3 rounded-[8px] bg-white text-ink text-base'),
  'components/Card.tsx': reactPart('Card', 'div', 'px-4 rounded-[12px] bg-white text-ink text-base'),
  'components/Badge.tsx': reactPart('Badge', 'span', 'h-6 px-2 rounded-[12px] bg-success text-white text-xs'),
  'components/Switch.tsx': reactPart('Switch', 'button', 'h-8 rounded-[16px] bg-primary text-white'),
};

const SHOP: Files = {
  'theme.css': `@import "tailwindcss";

@theme {
  --color-promo: #d9480f;
  --color-promo-pressed: #b23a0c;
  --color-ink: #171717;
}
`,
  'promo/PromoButton.tsx': reactPart('Button', 'button', 'h-9 px-4 rounded-[16px] bg-promo active:bg-promo-pressed text-white text-base font-semibold'),
  'promo/PromoCard.tsx': reactPart('Card', 'div', 'px-4 rounded-[16px] bg-white text-ink text-base'),
};

function folder(root: string, files: Files): File[] {
  return Object.entries(files).map(([path, content]) => {
    const file = new File([content], path.split('/').pop() ?? path);
    Object.defineProperty(file, 'webkitRelativePath', { value: `${root}/${path}` });
    return file;
  });
}

export function sampleFolders(): SampleFolder[] {
  return [
    { platform: 'ios', files: folder('acme-ios', IOS) },
    { platform: 'android', files: folder('acme-android', ANDROID) },
    { platform: 'web', files: folder('acme-web', WEB) },
    { platform: 'web', label: 'Shop', files: folder('acme-shop', SHOP) },
  ];
}
