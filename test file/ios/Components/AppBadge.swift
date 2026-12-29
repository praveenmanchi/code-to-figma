import SwiftUI

struct AppBadge: View {
    let label: String

    var body: some View {
        Text(label)
            .font(.system(size: 12, weight: .semibold))
            .padding(.horizontal, Spacing.sm)
            .frame(height: 24)
            .foregroundColor(Color("OnPrimary"))
            .background(Color("Success"))
            .cornerRadius(Radius.md)
    }
}
