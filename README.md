# NOVA Player

A native, offline-first media player for iPhone and iPad, built from scratch with SwiftUI and Apple's media frameworks.

## Current foundation
- Native SwiftUI app shell with a dark AMOLED-inspired interface.
- Local media import through the Files picker.
- Media files copied into the app's Documents/Media folder for offline access.
- Local library persistence with SwiftData.
- Video playback through AVKit.
- Audio playback service using AVPlayer, with background audio capability configured.
- Search, library filtering, and delete-from-library actions.

## Requirements
- Xcode 16 or later
- iOS/iPadOS 17.0+
- macOS with the iOS simulator or a connected device

## Open
Open `NOVAPlayer.xcodeproj` in Xcode, select your development team under Signing & Capabilities, then run on a simulator or device.

A device build must be signed by Apple. Free Personal Team signing has renewal limitations; GitHub Actions cannot bypass Apple's signing requirements.

## Notes
- This is an initial project foundation, not a finished production player.
- Import media you own or are authorized to use.
- YouTube and other online services are not downloaded by this app. Any online integration must follow the service's official capabilities and terms.
- Keep a separate backup of important media files; app storage is not a substitute for backup.
