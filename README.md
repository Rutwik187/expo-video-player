# ASS Subtitle Video Player

A clean, performant video player built with Expo that displays Advanced Sub Station Alpha (ASS) subtitles without complex parsing. Designed as a single-page application with cross-platform support.

## ✨ Features

- 🎬 **Native Video Playback** - Hardware-accelerated video using expo-video
- 📝 **ASS Subtitle Support** - Displays ASS subtitles with minimal processing
- 🎮 **Smooth Controls** - Play/pause, progress bar, and subtitle toggle
- 📱 **Cross-Platform** - Works on iOS, Android, and Web
- ⚡ **Performance Optimized** - No complex parsing, minimal overhead
- 🎯 **Single Page App** - Clean, focused user experience

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Expo CLI
- For mobile: Expo Go app or development build

### Installation

1. **Clone and navigate**:

   ```bash
   cd expo-video-player
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Add your content**:

   - Place your video file as `assets/video.mp4`
   - Place your ASS subtitle file as `assets/subtitles.ass`

4. **Start development server**:

   ```bash
   npm start
   ```

5. **Choose platform**:
   - **Web**: Press `w` or visit http://localhost:8081
   - **iOS**: Press `i` or scan QR with Camera app
   - **Android**: Press `a` or scan QR with Expo Go

## 📱 Platform Support

### 🌐 Web

```bash
npm run web
```

- Full desktop and mobile web support
- Responsive video player
- Modern browser compatibility

### 📱 iOS

```bash
npm run ios
```

- Native performance
- Hardware acceleration
- Picture-in-Picture support

### 🤖 Android

```bash
npm run android
```

- Optimized for various screen sizes
- Hardware acceleration
- Picture-in-Picture support

## 🏗️ Project Structure

```
expo-video-player/
├── app/
│   ├── _layout.tsx          # Root layout
│   ├── index.tsx            # Main app screen
│   └── +not-found.tsx       # 404 page
├── assets/
│   ├── video.mp4            # Your video file
│   ├── subtitles.ass        # Your ASS subtitle file
│   └── fonts/               # App fonts
├── components/
│   ├── NativeVideoPlayerWithASS.tsx    # Main video player
│   └── MinimalASSSubtitleOverlay.tsx    # Subtitle overlay
├── metro.config.js          # Metro bundler config (.ass support)
└── package.json             # Dependencies
```

## 🔧 How It Works

### Video Player Component

The main `NativeVideoPlayerWithASS` component:

- Uses expo-video for hardware-accelerated playback
- Loads ASS files without complex parsing
- Provides custom controls with smooth animations
- Handles responsive sizing across devices

### Subtitle Overlay

The `MinimalASSSubtitleOverlay` component:

- Extracts only essential data: timing and text
- Strips ASS formatting tags for clean display
- Synchronizes perfectly with video playback
- Renders as simple text overlay

### File Loading Process

1. **ASS File Loading**: Reads file content using expo-file-system
2. **Minimal Processing**: Extracts only dialogue lines with timing
3. **Tag Stripping**: Removes ASS formatting for clean text
4. **Real-time Display**: Shows appropriate subtitle based on current time

## 📝 Usage

### Basic Implementation

```typescript
import NativeVideoPlayerWithASS from "@/components/NativeVideoPlayerWithASS";

<NativeVideoPlayerWithASS
  videoSource={require("@/assets/video.mp4")}
  subtitleSource={require("@/assets/subtitles.ass")}
  autoPlay={false}
  showControlsProp={true}
  onError={(error) => console.error(error)}
/>;
```

### Props

- `videoSource`: Video file (local require() or remote URL)
- `subtitleSource`: ASS subtitle file (local require() or remote URL)
- `autoPlay`: Auto-start playback (default: false)
- `showControlsProp`: Show custom controls (default: true)
- `onError`: Error callback function

## 🎮 Controls

- **Tap Video**: Show/hide controls
- **Play/Pause**: Control playback
- **Progress Bar**: Visual playback progress
- **Subtitle Toggle**: Enable/disable subtitles
- **Time Display**: Current time / total duration

## 🔬 Technical Details

### Dependencies

- **expo-video**: Cross-platform video playback
- **expo-file-system**: File reading capabilities
- **expo-asset**: Asset management
- **react-native-reanimated**: Smooth animations

### Performance Features

- **No Complex Parsing**: Only extracts essential subtitle data
- **Hardware Acceleration**: Native video rendering
- **Minimal Re-renders**: Optimized React components
- **Responsive Design**: Adapts to any screen size

### ASS File Support

- **Dialogue Lines**: Extracts text and timing
- **Tag Stripping**: Removes formatting for clean display
- **Time Parsing**: Converts ASS time format to milliseconds
- **No Conversion**: Original .ass file remains unchanged

## 🐛 Troubleshooting

### Video Not Loading

- Ensure video is in MP4 format
- Check file path is correct
- Verify expo-video installation

### Subtitles Not Showing

- Check ASS file format (UTF-8 recommended)
- Verify subtitle toggle is enabled
- Ensure timing values are valid

### Performance Issues

- Update to latest Expo SDK
- Test on actual device vs simulator
- Check video file size and quality

## 🌐 Browser Compatibility

### Desktop

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge

### Mobile Web

- ✅ iOS Safari
- ✅ Chrome Mobile
- ✅ Firefox Mobile

## 📦 Building for Production

### Web Build

```bash
npx expo export -p web
```

### Native Apps

```bash
npx expo build:ios
npx expo build:android
```

Or use EAS Build:

```bash
eas build --platform ios
eas build --platform android
```

## 🔄 Development

### Adding New Features

1. Keep the minimal processing philosophy
2. Maintain cross-platform compatibility
3. Test on all supported platforms
4. Update documentation

### File Structure Guidelines

- Keep components focused and single-purpose
- Maintain clean separation between video and subtitle logic
- Use TypeScript for better development experience

## 📄 License

This project is for demonstration purposes. Check individual package licenses for production use.

## 🤝 Contributing

Feel free to submit issues and enhancement requests! This project demonstrates clean ASS subtitle integration without complex parsing.

---

**Made with ❤️ using Expo and React Native**
