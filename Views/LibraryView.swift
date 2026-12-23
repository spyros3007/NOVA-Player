import SwiftUI
import SwiftData
import UniformTypeIdentifiers

struct LibraryView: View {
    let kind: MediaKind
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \MediaItem.dateAdded, order: .reverse) private var allItems: [MediaItem]
    @State private var showingImporter = false
    @State private var searchText = ""
    @State private var importError: String?

    private var items: [MediaItem] {
        allItems.filter { $0.kind == kind && (searchText.isEmpty || $0.title.localizedCaseInsensitiveContains(searchText)) }
    }

    var body: some View {
        NavigationStack {
            ZStack {
                Color.black.ignoresSafeArea()
                if items.isEmpty {
                    ContentUnavailableView(
                        kind == .video ? "Your movie library is empty" : "Your music library is empty",
                        systemImage: kind == .video ? "film" : "music.note",
                        description: Text("Import files from the Files app to keep them available offline.")
                    )
                } else {
                    List {
                        ForEach(items) { item in
                            NavigationLink {
                                PlayerView(item: item)
                            } label: {
                                HStack(spacing: 14) {
                                    Image(systemName: kind == .video ? "play.rectangle.fill" : "waveform")
                                        .font(.title2).foregroundStyle(.cyan)
                                        .frame(width: 44, height: 44)
                                        .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 12))
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(item.title).font(.headline).foregroundStyle(.white).lineLimit(1)
                                        Text(item.lastPosition > 0 ? "Continue • \(Int(item.lastPosition)) sec" : "On this device")
                                            .font(.caption).foregroundStyle(.secondary)
                                    }
                                }.padding(.vertical, 4)
                            }
                            .listRowBackground(Color.white.opacity(0.045))
                            .swipeActions {
                                Button(role: .destructive) {
                                    MediaStorage.deleteFile(for: item)
                                    modelContext.delete(item)
                                } label: { Label("Delete", systemImage: "trash") }
                            }
                        }
                    }
                    .scrollContentBackground(.hidden)
                }
            }
            .navigationTitle(kind == .video ? "NOVA Movies" : "NOVA Music")
            .searchable(text: $searchText, prompt: "Search library")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showingImporter = true } label: { Image(systemName: "plus.circle.fill").font(.title2) }
                }
            }
            .fileImporter(isPresented: $showingImporter, allowedContentTypes: [.movie, .video, .audio, .mpeg4Movie, .mp3, .mpeg4Audio], allowsMultipleSelection: true) { result in
                do {
                    for url in try result.get() {
                        let imported = try ImportService.copyIntoLibrary(from: url)
                        let item = MediaItem(title: url.deletingPathExtension().lastPathComponent,
                                             filename: imported.filename, kind: imported.kind)
                        modelContext.insert(item)
                    }
                } catch {
                    importError = error.localizedDescription
                }
            }
            .alert("Import failed", isPresented: Binding(get: { importError != nil }, set: { if !$0 { importError = nil } })) {
                Button("OK", role: .cancel) { importError = nil }
            } message: { Text(importError ?? "Unknown error") }
        }
    }
}
