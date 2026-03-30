"""
Simple icon generator for YT Music Crossfade extension
Requires PIL/Pillow: pip install Pillow
"""

from PIL import Image, ImageDraw, ImageFont
import os

# Create icons directory if it doesn't exist
os.makedirs('icons', exist_ok=True)

# Spotify Green color
SPOTIFY_GREEN = (29, 185, 84)  # #1db954
DARK_GREEN = (24, 150, 67)
WHITE = (255, 255, 255)

def create_icon(size):
    """Create a simple crossfade icon"""
    # Create new image with green background
    img = Image.new('RGB', (size, size), SPOTIFY_GREEN)
    draw = ImageDraw.Draw(img)
    
    # Draw two overlapping waves to represent crossfade
    if size == 16:
        # Simple scaled version for 16x16
        draw.arc([2, 4, 8, 10], 0, 180, fill=WHITE, width=1)
        draw.arc([8, 4, 14, 10], 0, 180, fill=WHITE, width=1)
    else:
        margin = size // 8
        wave_radius = size // 4
        
        # Left wave (fade out)
        left_x = margin
        left_y = size // 2
        draw.arc([left_x, left_y - wave_radius, left_x + wave_radius*2, left_y + wave_radius], 
                 0, 180, fill=WHITE, width=2)
        
        # Right wave (fade in)
        right_x = size - margin - wave_radius*2
        right_y = size // 2
        draw.arc([right_x, right_y - wave_radius, right_x + wave_radius*2, right_y + wave_radius], 
                 0, 180, fill=WHITE, width=2)
        
        # Draw arrow in middle pointing right
        arrow_x = size // 2
        arrow_y = size // 2
        arrow_size = wave_radius // 2
        draw.polygon([
            (arrow_x - arrow_size, arrow_y - arrow_size),
            (arrow_x - arrow_size, arrow_y + arrow_size),
            (arrow_x + arrow_size, arrow_y)
        ], fill=WHITE)
    
    return img

# Generate icons
sizes = [16, 48, 128]
for size in sizes:
    icon = create_icon(size)
    filename = f'icons/icon{size}.png'
    icon.save(filename)
    print(f'✓ Created {filename}')

print('\nIcons generated successfully! You can now load the extension in Chrome.')
