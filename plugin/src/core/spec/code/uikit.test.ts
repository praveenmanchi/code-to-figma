import { describe, expect, it } from 'vitest';
import { extractSpec } from './index';
import { color, comp, dim, find, hexOf, numOf, strOf, tok } from './testUtils';

const tokens = [tok('Surface', 'ios', color(1, 1, 1)), tok('Spacing.md', 'ios', dim(16, 'pt'))];

function uikit(body: string): ReturnType<typeof extractSpec> {
  const content = `import UIKit\nfinal class Btn: UIButton {\n  func setup() {\n${body}\n  }\n}\n`;
  return extractSpec(comp('Btn', 'ios', 'uikit', 'Btn.swift'), { path: 'Btn.swift', content }, tokens);
}

describe('UIKit extraction', () => {
  it('layer, colours, anchors and alpha', () => {
    const s = uikit(
      [
        'layer.cornerRadius = 10 // comment = 99',
        'self.layer.borderWidth = 1',
        'layer.borderColor = UIColor.black.cgColor',
        'backgroundColor = UIColor(named: "Surface")',
        'textColor = .white',
        'heightAnchor.constraint(equalToConstant: 44).isActive = true',
        'heightAnchor.constraint(greaterThanOrEqualToConstant: Spacing.md).isActive = true',
        'widthAnchor.constraint(equalToConstant: 120).isActive = true',
        'widthAnchor.constraint(greaterThanOrEqualToConstant: 10).isActive = true',
        'alpha = 0.4',
        'contentEdgeInsets = UIEdgeInsets(top: 8, left: 12, bottom: 8, right: 12)',
      ].join('\n'),
    );
    expect(find(s, 'radius')).toMatchObject({ value: { value: 10 }, raw: 'layer.cornerRadius = 10', line: 4 });
    expect(numOf(find(s, 'border-width'))).toBe(1);
    expect(hexOf(find(s, 'border-color'))).toBe('#000000');
    expect(find(s, 'background')).toMatchObject({ tokenRef: 'Surface', value: { r: 1 } });
    expect(hexOf(find(s, 'foreground'))).toBe('#FFFFFF');
    expect(numOf(find(s, 'height'))).toBe(44);
    expect(find(s, 'min-height')?.tokenRef).toBe('Spacing.md');
    expect(numOf(find(s, 'width'))).toBe(120);
    expect(numOf(find(s, 'opacity'))).toBe(0.4);
    expect([numOf(find(s, 'padding-x')), numOf(find(s, 'padding-y'))]).toEqual([12, 8]);
  });

  it('title colours per state, fonts and button configuration', () => {
    const s = uikit(
      [
        'setTitleColor(.white, for: .normal)',
        'setTitleColor(UIColor(named: "Surface"), for: .highlighted)',
        'setTitleColor(.black, for: .disabled)',
        'setTitleColor(.black, for: .application)',
        'titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)',
        'var config = UIButton.Configuration.filled()',
        'config.baseBackgroundColor = .black',
        'config.baseForegroundColor = .white',
        'config.contentInsets = NSDirectionalEdgeInsets(top: 4, leading: 6, bottom: 4, trailing: 6)',
        'alpha = isEnabled ? 1 : 0.5',
      ].join('\n'),
    );
    expect(hexOf(find(s, 'foreground'))).toBe('#FFFFFF');
    expect(find(s, 'foreground', 'pressed')?.tokenRef).toBe('Surface');
    expect(hexOf(find(s, 'foreground', 'disabled'))).toBe('#000000');
    expect(numOf(find(s, 'font-size'))).toBe(17);
    expect(numOf(find(s, 'font-weight'))).toBe(600);
    expect(strOf(find(s, 'font-family'))).toBe('SF Pro');
    expect(hexOf(find(s, 'background'))).toBe('#000000');
    expect(numOf(find(s, 'padding-x'))).toBe(6);
    expect(find(s, 'opacity')).toBeUndefined();
  });

  it('empty insets and unknown fonts produce nothing', () => {
    const s = uikit('contentEdgeInsets = UIEdgeInsets()\nfont = AppFont.body');
    expect(s.props).toEqual([]);
  });
});
