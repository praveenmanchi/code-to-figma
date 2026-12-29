import SwiftUI

struct AppTextField: View {
    let text: String

    var body: some View {
        Text(text)
            .font(.system(size: 17, weight: .regular))
            .padding(.horizontal, Spacing.md)
            .frame(height: 44)
            .foregroundColor(Color("Ink"))
            .background(Color("Surface"))
            .cornerRadius(Radius.field)
            .overlay(RoundedRectangle(cornerRadius: Radius.field).stroke(Color("Line"), lineWidth: 1))
    }
}
