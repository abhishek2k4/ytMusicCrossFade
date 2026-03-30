# YT Music Crossfade Extension

A Chrome extension that adds smooth crossfade functionality to YouTube Music playback.

## Features

- ✨ **Automatic Crossfade**: Smooth volume fade between songs in your playlist
- ⏱️ **Configurable Duration**: Set crossfade duration from 0.5s to 10s (default: 5s)
- 🎚️ **Easy Controls**: Simple popup UI to enable/disable and adjust settings
- 💾 **Persistent Settings**: Settings sync across your Chrome profile
- 🚀 **Zero Overhead**: Only activates on YouTube Music, minimal performance impact

## How It Works

When a song transition is detected in your YouTube Music playlist:
1. The current song's volume gradually fades out
2. The new song fades in smoothly
3. Transition happens over your configured duration

## Installation

### Manual Installation (Developer Mode)

1. **Download or clone** this extension folder
2. **Add Icons**: 
   - Replace placeholder icon files with actual icons (16x16, 48x48, 128x128 PNG)
   - Icons should go in the `icons/` folder
3. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked**
   - Select the `ytMusicCrossFade` folder
4. **Verify**: You should see the extension in your toolbar

## Usage

1. Go to [YouTube Music](https://music.youtube.com)
2. Click the extension icon in your toolbar
3. Adjust the **Fade Duration** slider (0.5s - 10s)
4. Toggle **Enable Crossfade** on/off
5. Click **Save Settings**
6. Start a playlist and enjoy smooth crossfades!

## Files

- `manifest.json` - Extension configuration
- `content.js` - Song transition detection & fade logic
- `background.js` - Service worker for settings management
- `popup.html` - Settings UI
- `popup.js` - Popup logic
- `styles.css` - Popup styling
- `icons/` - Extension icons (16, 48, 128px)

## Configuration

All settings are stored in Chrome's sync storage and persist across devices (if you're logged into Chrome).

### Settings

- **Crossfade Duration**: How long the fade transition takes (0.5s - 10s)
- **Enable Crossfade**: Toggle the feature on/off

## Troubleshooting

### Crossfade not working?

1. **Check console logs**: Open DevTools (F12) → Console tab while playing music
2. **Verify video element**: Look for `[YT Crossfade] Video element found` message
3. **Check settings**: Make sure "Enable Crossfade" is toggled ON
4. **Reload extension**: Go to `chrome://extensions/` and click the reload icon

### Volume not changing?

- YouTube Music may override volume settings in some cases
- Try adjusting your actual speaker volume in parallel with the extension's fade
- This is a platform limitation, not a bug

## Technical Details

### Transition Detection

The extension detects song transitions using:
- `loadstart` event on the video element
- Source (`src`) attribute changes
- Current time resets

### Volume Fade Animation

- Uses `requestAnimationFrame` for smooth 60fps animation
- Linear interpolation between start and end volumes
- Respects pause events during fade

### Pause Behavior

If you pause during a crossfade:
- The fade animation stops
- Volume is restored to the previous song's level
- Prevents abrupt volume changes

## Privacy & Permissions

- **storage**: Saves your crossfade settings
- **activeTab**: Detects when you're on YouTube Music
- No data is sent anywhere; everything runs locally

## Known Limitations

1. **YouTube Music Player Constraints**: The extension works with the video element's volume property, which YouTube Music may override in certain scenarios
2. **Manual Skips**: Crossfade applies to auto-transitions in playlists; manual next/previous skips may have different behavior
3. **Offline Content**: Only works for streamed content, not downloaded music

## Future Improvements

- [ ] Preset fade curves (linear, ease-in, ease-out)
- [ ] Per-playlist settings
- [ ] Visual fade indicator in the player
- [ ] Keyboard shortcuts
- [ ] A/B button to test crossfade

## Contributing

Issues and suggestions welcome! Please test thoroughly on YouTube Music before reporting bugs.

## License

MIT License - Feel free to modify and distribute.

---

**Note**: This extension is not affiliated with YouTube or Google. It's an independent tool for enhancing YouTube Music playback.
