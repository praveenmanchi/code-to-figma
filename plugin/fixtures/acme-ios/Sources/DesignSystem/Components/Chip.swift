import SwiftUI

struct Chip: View {
    enum Variant { case filter, input, selected }
    let label: String
    var body: some View {
        Text(label).padding(.horizontal, Spacing.sm).frame(height: 32)
            .background(Color("Surface")).clipShape(Capsule())
    }
}
