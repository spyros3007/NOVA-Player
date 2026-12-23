import Foundation
import UniformTypeIdentifiers

enum ImportService {
    static func copyIntoLibrary(from sourceURL: URL) throws -> (filename: String, kind: MediaKind) {
        let hasAccess = sourceURL.startAccessingSecurityScopedResource()
        defer {
            if hasAccess { sourceURL.stopAccessingSecurityScopedResource() }
        }

        let ext = sourceURL.pathExtension.isEmpty ? "media" : sourceURL.pathExtension
        let filename = "\(UUID().uuidString).\(ext)"
        let destination = MediaStorage.directory.appendingPathComponent(filename)
        try FileManager.default.copyItem(at: sourceURL, to: destination)

        let type = UTType(filenameExtension: ext)
        let kind: MediaKind = (type?.conforms(to: .audio) == true) ? .audio : .video
        return (filename, kind)
    }
}
