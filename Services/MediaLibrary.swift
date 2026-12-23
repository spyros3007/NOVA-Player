import Foundation

enum MediaStorage {
    static var directory: URL {
        let documents = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let folder = documents.appendingPathComponent("Media", isDirectory: true)
        if !FileManager.default.fileExists(atPath: folder.path) {
            try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        }
        return folder
    }

    static func url(for item: MediaItem) -> URL {
        directory.appendingPathComponent(item.filename)
    }

    static func deleteFile(for item: MediaItem) {
        try? FileManager.default.removeItem(at: url(for: item))
    }
}
