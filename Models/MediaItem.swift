import Foundation
import SwiftData

enum MediaKind: String, Codable {
    case video
    case audio
}

@Model
final class MediaItem {
    var id: UUID
    var title: String
    var filename: String
    var kindRawValue: String
    var dateAdded: Date
    var duration: Double
    var lastPosition: Double

    var kind: MediaKind {
        get { MediaKind(rawValue: kindRawValue) ?? .video }
        set { kindRawValue = newValue.rawValue }
    }

    init(title: String, filename: String, kind: MediaKind, duration: Double = 0) {
        self.id = UUID()
        self.title = title
        self.filename = filename
        self.kindRawValue = kind.rawValue
        self.dateAdded = .now
        self.duration = duration
        self.lastPosition = 0
    }
}
