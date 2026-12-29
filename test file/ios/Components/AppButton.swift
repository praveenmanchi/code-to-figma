import SwiftUI

struct AppButton: View {
    let title: String

    var body: some View {
        Text(title)
            .font(.system(size: 17, weight: .semibold))
            .padding(.horizontal, Spacing.lg)
            .frame(height: 48)
            .foregroundColor(Color("OnPrimary"))
            .background(Color("Primary"))
            .cornerRadius(Radius.md)
    }
}
