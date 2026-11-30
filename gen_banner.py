import os, sys, io, requests
from PIL import Image, ImageDraw, ImageFont

# Paths
project_dir = r'C:/Users/IT Officer/.gemini/antigravity/scratch/ghar-kharcha-manager'
font_url = 'https://raw.githubusercontent.com/abid-mujtaba/ttf-jameel-noori-nastaleeq/master/Jameel%20Noori%20Nastaleeq.ttf'
font_path = os.path.join(project_dir, 'Jameel-Noori-Nastaleeq.ttf')

# Download font if missing
if not os.path.isfile(font_path):
    resp = requests.get(font_url, timeout=30)
    resp.raise_for_status()
    with open(font_path, 'wb') as f:
        f.write(resp.content)
    print('Font downloaded')
else:
    print('Font already exists')

# Image dimensions (4:5 portrait, e.g., 1080x1350)
img_w, img_h = 1080, 1350
background = (30, 120, 70)  # emerald greenish
img = Image.new('RGB', (img_w, img_h), background)
draw = ImageDraw.Draw(img)

# Helper to load font
def load_font(size):
    return ImageFont.truetype(font_path, size)

# Headline
headline = 'گھر خرچہ مینیجر'
font_head = load_font(80)
# Calculate size
w, h = draw.textsize(headline, font=font_head)
draw.text(((img_w - w) / 2, 150), headline, font=font_head, fill='white')

# Feature bullets
features = [
    '• مفت ٹرائل (10 دن)',
    '• آسان ادائیگی EasyPaisa',
    '• لائسنس کی تجدید 1000 روپے/سال'
]
font_feat = load_font(50)
y = 300
for line in features:
    w, h = draw.textsize(line, font=font_feat)
    draw.text(((img_w - w) / 2, y), line, font=font_feat, fill='white')
    y += 80

# Footer
footer = 'Jiksani Solutions | 0304-1291775 | Muhammad Asim Raza'
font_footer = load_font(40)
w, h = draw.textsize(footer, font=font_footer)
draw.text(((img_w - w) / 2, 1200), footer, font=font_footer, fill='white')

# Save image
out_path = os.path.join(project_dir, 'ad_banner_urdu.jpg')
img.save(out_path, 'JPEG')
print('Banner saved to', out_path)
