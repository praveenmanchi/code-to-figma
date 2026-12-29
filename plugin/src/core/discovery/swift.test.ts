import { describe, expect, it } from 'vitest';
import { discoverSwiftComponents } from './swift';

const SWIFTUI = `import SwiftUI

// struct CommentedOut: View { }
/// A primary call-to-action button.
public struct AcmeButton: View {
    enum Style {
        case primary, secondary
        case destructive(label: String, count: Int)
    }
    enum Size { case small; case large }

    let title: String
    var style: Style = .primary

    var body: some View {
        Text(title)
            .font(.headline)
            .foregroundColor(.white)
            .padding(.horizontal, Spacing.md)
            .background(Color.brandPrimary)
            .background(.ultraThinMaterial)
            .cornerRadius(Radius.lg)
            .overlay(Text("struct Fake: View {}"))
            .tint(Color("AccentBrand"))
    }
}

struct Card<Content: View>: View, Equatable where Content: Equatable {
    let content: Content
    var body: some View {
        content.padding(Spacing.lg).background(Color.surface).font(Typography.body)
    }
}

struct CardStyleHelper: Equatable { }
`;

const UIKIT = `import UIKit

final class AcmeTextField: UITextField {
    override init(frame: CGRect) {
        super.init(frame: frame)
        textColor = UIColor(named: "TextPrimary")
        backgroundColor = UIColor.surfaceSecondary
        layer.cornerRadius = Radius.sm
    }
}

open class BadgeView: UIView {}
class ProfileHeaderView: UICollectionReusableView {}
class ProductCell: UICollectionViewCell, Reusable {}
class SettingsViewController: UIViewController {}
class Networking: NSObject {}
`;

const STYLE_ENUM_OUTSIDE = `import SwiftUI

enum ChipVariant { case filled, outlined }

struct Chip: View {
    var body: some View { Text("chip") }
}
`;

describe('discoverSwiftComponents', () => {
  it('finds SwiftUI views with variant hints and token refs, ignoring comments and strings', () => {
    const result = discoverSwiftComponents({ path: 'Sources/DS/AcmeButton.swift', content: SWIFTUI });
    expect(result.map((c) => c.name)).toEqual(['AcmeButton', 'Card']);
    const button = result[0];
    expect(button).toMatchObject({
      key: 'button',
      platform: 'ios',
      stack: 'swiftui',
      file: 'Sources/DS/AcmeButton.swift',
      line: 5,
    });
    expect(button.variantHints).toEqual(['style=primary', 'style=secondary', 'style=destructive', 'size=small', 'size=large']);
    expect(button.tokenRefs).toEqual([
      'Font.headline',
      'Color.white',
      'Spacing.md',
      'Color.brandPrimary',
      'Radius.lg',
      'Color("AccentBrand")',
    ]);
  });

  it('handles generic structs with multiple conformances', () => {
    const card = discoverSwiftComponents({ path: 'Card.swift', content: SWIFTUI })[1];
    expect(card.line).toBe(28);
    expect(card.variantHints).toEqual([]);
    expect(card.tokenRefs).toEqual(['Spacing.lg', 'Color.surface', 'Typography.body']);
  });

  it('finds UIKit subclasses of views and controls but not controllers', () => {
    const result = discoverSwiftComponents({ path: 'UI/Components.swift', content: UIKIT });
    expect(result.map((c) => [c.name, c.stack, c.line])).toEqual([
      ['AcmeTextField', 'uikit', 3],
      ['BadgeView', 'uikit', 12],
      ['ProfileHeaderView', 'uikit', 13],
      ['ProductCell', 'uikit', 14],
    ]);
    expect(result[0].key).toBe('textfield');
    expect(result[0].tokenRefs).toEqual(['UIColor(named: "TextPrimary")', 'UIColor.surfaceSecondary', 'Radius.sm']);
  });

  it('picks up <Component>Variant enums declared outside the struct', () => {
    const [chip] = discoverSwiftComponents({ path: 'Chip.swift', content: STYLE_ENUM_OUTSIDE });
    expect(chip.variantHints).toEqual(['variant=filled', 'variant=outlined']);
  });

  it('returns [] for empty or malformed input without throwing', () => {
    expect(discoverSwiftComponents({ path: 'a.swift', content: '' })).toEqual([]);
    expect(discoverSwiftComponents({ path: 'a.swift', content: 'struct Broken: View { var body: some View { "' })).toHaveLength(1);
    expect(discoverSwiftComponents({ path: 'a.swift', content: 'struct : View {' })).toEqual([]);
  });
});
