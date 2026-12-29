$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$src = Resolve-Path 'apps/desktop/src-tauri'
$logo = [Drawing.Image]::FromFile("$src/icons/icon.png")
function Write-Banner($name,$w,$h,$left,$top,$size,$font,$x,$y) {
  $bitmap = [Drawing.Bitmap]::new($w,$h,[Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [Drawing.Graphics]::FromImage($bitmap)
  $g.Clear([Drawing.Color]::White)
  $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.DrawImage($logo,[Drawing.Rectangle]::new($left,$top,$size,$size))
  $face = [Drawing.Font]::new('Segoe UI',[single]$font,[Drawing.FontStyle]::Regular,[Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('business@rainy.studio',$face,[Drawing.Brushes]::MidnightBlue,[single]$x,[single]$y)
  $bitmap.Save("$src/installer/$name.bmp",[Drawing.Imaging.ImageFormat]::Bmp)
  $g.Dispose(); $bitmap.Dispose(); $face.Dispose()
}
Write-Banner header 150 57 56 1 36 12 12 38
Write-Banner sidebar 164 314 33 72 98 13 13 189
Write-Banner banner 493 58 407 1 37 12 357 38
Write-Banner dialog 493 312 26 71 98 12 11 185
$logo.Dispose()
