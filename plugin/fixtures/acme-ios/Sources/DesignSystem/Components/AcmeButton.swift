import SwiftUI

struct AcmeButton: View {
    enum Style { case primary, secondary, tertiary }
    enum Size { case sm, md, lg }
    let title: String
    var style: Style = .primary
    var size: Size = .md

    var body: some View {
        Text(title)
            .font(.system(size: 17, weight: .semibold))
            .padding(.horizontal, Spacing.lg)
            .frame(height: 48)
            .foregroundColor(.white)
            .background(Color.brandPrimary)
            .cornerRadius(Radius.md)
    }
}
