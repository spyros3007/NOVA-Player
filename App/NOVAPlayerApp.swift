import SwiftUI
import SwiftData

@main
struct NOVAPlayerApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
                .preferredColorScheme(.dark)
        }
        .modelContainer(for: MediaItem.self)
    }
}
