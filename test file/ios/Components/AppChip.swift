import SwiftUI

struct AppChip: View {
    let label: String

    var body: some View {
        Text(label)
            .font(.system(size: 14, weight: .medium))
            .padding(.horizontal, Spacing.md)
            .frame(height: 32)
            .foregroundColor(Color("Ink"))
            .background(Color("Fill"))
            .cornerRadius(Radius.lg)
    }
}
