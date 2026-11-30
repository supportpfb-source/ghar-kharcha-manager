# PowerShell script to generate Roman Urdu advertising banner
# Paths
$projectDir = 'C:/Users/IT Officer/.gemini/antigravity/scratch/ghar-kharcha-manager'
$fontUrl = 'https://github.com/google/fonts/raw/main/ofl/montserrat/Montserrat-Regular.ttf'
$fontPath = Join-Path $projectDir 'Montserrat-Regular.ttf'
# Download font if missing
if (-Not (Test-Path $fontPath)) {
    Write-Host "Downloading Montserrat font..."
    Invoke-WebRequest -Uri $fontUrl -OutFile $fontPath
} else { Write-Host "Font already exists" }

Add-Type -AssemblyName System.Drawing

# Image dimensions (4:5 portrait) 1080x1350
$width = 1080
$height = 1350
$bitmap = New-Object System.Drawing.Bitmap $width, $height
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
# Background color (emerald greenish)
$bgColor = [System.Drawing.Color]::FromArgb(30,120,70)
$graphics.Clear($bgColor)

# Helper to load font
function Load-Font($size) {
    return New-Object System.Drawing.Font($fontPath, $size)
}

# Text settings
$white = [System.Drawing.Brushes]::White

# Headline (Roman Urdu)
$headline = 'Ghar Kharcha Manager'
$fontHead = Load-Font 80
$sizeF = $graphics.MeasureString($headline, $fontHead)
$x = ($width - $sizeF.Width) / 2
$y = 150
$graphics.DrawString($headline, $fontHead, $white, $x, $y)

# Feature bullets
$features = @(
    '• Free Trial (10 days)',
    '• Easy Payment via EasyPaisa',
    '• License Renewal 1000 PKR/year'
)
$fontFeat = Load-Font 50
$y = 300
foreach ($line in $features) {
    $sizeF = $graphics.MeasureString($line, $fontFeat)
    $x = ($width - $sizeF.Width) / 2
    $graphics.DrawString($line, $fontFeat, $white, $x, $y)
    $y += 80
}

# Footer
$footer = 'Jiksani Solutions | 0304-1291775 | Muhammad Asim Raza'
$fontFoot = Load-Font 40
$sizeF = $graphics.MeasureString($footer, $fontFoot)
$x = ($width - $sizeF.Width) / 2
$y = 1200
$graphics.DrawString($footer, $fontFoot, $white, $x, $y)

# Save image
$outPath = Join-Path $projectDir 'ad_banner_roman_urdu.jpg'
$bitmap.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Jpeg)
Write-Host "Banner saved to $outPath"
