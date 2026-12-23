import SwiftUI

struct RootView: View {
    var body: some View {
        TabView {
            LibraryView(kind: .video)
                .tabItem { Label("Movies", systemImage: "film") }
            LibraryView(kind: .audio)
                .tabItem { Label("Music", systemImage: "music.note") }
        }
        .tint(.cyan)
    }
}
