# 🚀 Quick Start - YT Music Crossfade Extension

## Installation (2 minutes)

1. **Open Chrome extensions page**: `chrome://extensions/`
2. **Enable Developer mode** (top-right toggle)
3. **Click "Load unpacked"**
4. **Select** `e:\WebDev\ytMusicCrossFade` folder
5. **Done!** Icon appears in toolbar

## First Use (1 minute)

1. Go to [YouTube Music](https://music.youtube.com)
2. Click the **green extension icon** in toolbar
3. Adjust **Fade Duration** (default 5s)
4. Ensure **Enable Crossfade** is toggled ON
5. Click **Save Settings**
6. Start a playlist and enjoy! 🎵

## What to Expect

- **Auto-transitions** between songs in playlists: Sound gradually fades from old song to new
- **Customize fade speed**: 0.5s (quick) to 10s (slow)
- **Toggle on/off**: Instantly disable without uninstalling
- **Settings persist**: Preferences saved across sessions

## Test Checklist

- [ ] Extension installed and icon visible
- [ ] Popup opens when clicking icon
- [ ] Settings save successfully
- [ ] Play YouTube Music playlist
- [ ] Notice smooth fade between songs
- [ ] Check console (F12) for logs prefixed with `[YT Crossfade]`

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Popup won't open | Reload extension at `chrome://extensions/` |
| No crossfade effect | Check settings are ON; verify playing playlist; check console for errors |
| Settings reset | Click "Save Settings"; verify sync storage isn't disabled |
| Icon missing | Hard refresh YouTube Music (Ctrl+Shift+R) |

## Documentation

- **Full Guide**: See [README.md](README.md)
- **Detailed Testing**: See [TESTING.md](TESTING.md)
- **Icon Setup**: See [ICON_SETUP.md](ICON_SETUP.md)

---

**That's it! Enjoy smooth crossfades on YouTube Music.** 🎧✨

Need help? Check the console (F12) for `[YT Crossfade]` debug messages or review the full README.
