## Icon Setup

You need to create PNG icons for the extension to work properly in Chrome extensions.

### Required Icon Sizes:
- 16x16 pixels (icon16.png)
- 48x48 pixels (icon48.png)
- 128x128 pixels (icon128.png)

### Quick Icon Generation

#### Option 1: Using an online tool
1. Go to [Favicon Generator](https://www.favicon-generator.org/) or similar
2. Create a simple icon (e.g., musical note, crossfade symbol)
3. Download as PNG
4. Place in the icons/ folder

#### Option 2: Using Python (if you have Python installed)
```bash
# Create a simple script to generate placeholder icons
python icon_generator.py
```

#### Option 3: Using ImageMagick (if installed)
```bash
# Create simple green icons with text
convert -size 128x128 xc:"#1db954" icons/icon128.png
convert -size 48x48 xc:"#1db954" icons/icon48.png
convert -size 16x16 xc:"#1db954" icons/icon16.png
```

### Suggested Icon Style:
- **Color**: Spotify Green (#1db954) or similar
- **Symbol**: Musical note, wave symbol, or crossfade arrows
- **Style**: Flat design, clean and simple

### Once Icons Are Added:
1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the ytMusicCrossFade folder
5. The extension should now appear with your icons
