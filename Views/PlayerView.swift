import SwiftUI
import AVKit

struct PlayerView: View {
    @Environment(\.modelContext) private var modelContext
    @Bindable var item: MediaItem
    @State private var player: AVPlayer?

    var body: some View {
        Group {
            if item.kind == .video {
                if let player {
                    VideoPlayer(player: player)
                        .background(.black)
                        .onDisappear {
                            item.lastPosition = player.currentTime().seconds
                            player.pause()
                        }
                } else {
                    ProgressView().tint(.cyan)
                }
            } else {
                VStack(spacing: 24) {
                    Image(systemName: "waveform").font(.system(size: 76)).foregroundStyle(.cyan)
                    Text(item.title).font(.title2.bold()).multilineTextAlignment(.center)
                    Button {
                        AudioPlaybackService.shared.play(url: MediaStorage.url(for: item), title: item.title)
                    } label: {
                        Label("Play audio", systemImage: "play.fill")
                            .font(.headline).padding(.horizontal, 28).padding(.vertical, 14)
                            .background(.cyan, in: Capsule()).foregroundStyle(.black)
                    }
                }.frame(maxWidth: .infinity, maxHeight: .infinity).background(.black)
            }
        }
        .navigationTitle(item.title)
        .navigationBarTitleDisplayMode(.inline)
        .task {
            if item.kind == .video {
                let avPlayer = AVPlayer(url: MediaStorage.url(for: item))
                if item.lastPosition > 0 {
                    avPlayer.seek(to: CMTime(seconds: item.lastPosition, preferredTimescale: 600))
                }
                player = avPlayer
                avPlayer.play()
            }
        }
    }
}
