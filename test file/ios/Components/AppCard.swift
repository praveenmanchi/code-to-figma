import SwiftUI

struct AppCard: View {
    let title: String

    var body: some View {
        Text(title)
            .font(.system(size: 17, weight: .semibold))
            .padding(.horizontal, Spacing.lg)
            .padding(.vertical, Spacing.lg)
            .foregroundColor(Color("Ink"))
            .background(Color("Surface"))
            .cornerRadius(Radius.lg)
    }
}
