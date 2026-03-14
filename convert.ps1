# ============================================================
# convert.ps1 — 将 .webm 转换为 .mp4
# 用法：
#   .\convert.ps1                      # 转换当前目录下最新的 .webm
#   .\convert.ps1 fractal-123.webm     # 指定文件
#   .\convert.ps1 fractal-123.webm out.mp4  # 指定输入和输出
# ============================================================

param(
    [string]$Input  = "",
    [string]$Output = ""
)

# ── 1. 确保 ffmpeg 可用 ───────────────────────────────────────
function Ensure-FFmpeg {
    if (Get-Command ffmpeg -ErrorAction SilentlyContinue) { return }

    Write-Host "ffmpeg 未找到，尝试通过 winget 安装..." -ForegroundColor Yellow

    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Write-Error "winget 不可用，请手动安装 ffmpeg：https://ffmpeg.org/download.html"
        exit 1
    }

    winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -ne 0) {
        Write-Error "ffmpeg 安装失败，请手动安装后重试。"
        exit 1
    }

    # 刷新 PATH
    $env:PATH = [System.Environment]::GetEnvironmentVariable("PATH", "Machine") + ";" +
                [System.Environment]::GetEnvironmentVariable("PATH", "User")

    if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
        Write-Error "安装完成但 ffmpeg 仍不在 PATH 中，请重新打开终端后再运行脚本。"
        exit 1
    }

    Write-Host "ffmpeg 安装成功。" -ForegroundColor Green
}

Ensure-FFmpeg

# ── 2. 确定输入文件 ───────────────────────────────────────────
if ($Input -eq "") {
    # 自动选最新的 .webm（优先查 Downloads 文件夹，再查当前目录）
    $searchDirs = @(
        "$env:USERPROFILE\Downloads",
        $PSScriptRoot
    )
    $webmFile = $null
    foreach ($dir in $searchDirs) {
        $found = Get-ChildItem -Path $dir -Filter "*.webm" -ErrorAction SilentlyContinue |
                 Sort-Object LastWriteTime -Descending |
                 Select-Object -First 1
        if ($found) { $webmFile = $found; break }
    }
    if (-not $webmFile) {
        Write-Error "未找到 .webm 文件。请将文件放到 Downloads 或脚本目录，或通过参数指定路径。"
        exit 1
    }
    $inputPath = $webmFile.FullName
    Write-Host "自动选择文件：$inputPath" -ForegroundColor Cyan
} else {
    $inputPath = Resolve-Path $Input -ErrorAction SilentlyContinue
    if (-not $inputPath) {
        Write-Error "文件不存在：$Input"
        exit 1
    }
}

# ── 3. 确定输出文件 ───────────────────────────────────────────
if ($Output -eq "") {
    $outputPath = [System.IO.Path]::ChangeExtension($inputPath, ".mp4")
} else {
    $outputPath = $Output
}

Write-Host ""
Write-Host "  输入：$inputPath"  -ForegroundColor White
Write-Host "  输出：$outputPath" -ForegroundColor White
Write-Host ""

# ── 4. 执行转换 ───────────────────────────────────────────────
# -c:v libx264  高兼容 H.264
# -crf 18       质量（0=无损, 23=默认, 18=高质量）
# -preset fast  编码速度
# -pix_fmt yuv420p  兼容 Windows/iOS/Android 播放器
# -c:a copy     保留音频（若无音频自动跳过）
# -movflags +faststart  支持边下载边播放
ffmpeg -y -i $inputPath `
       -c:v libx264 -crf 18 -preset fast `
       -pix_fmt yuv420p `
       -an `
       -movflags +faststart `
       $outputPath

if ($LASTEXITCODE -eq 0) {
    $sizeMB = [math]::Round((Get-Item $outputPath).Length / 1MB, 2)
    Write-Host ""
    Write-Host "转换成功！文件大小：${sizeMB} MB" -ForegroundColor Green
    Write-Host "输出路径：$outputPath"            -ForegroundColor Green
    # 在资源管理器中高亮显示输出文件
    Start-Process explorer.exe -ArgumentList "/select,`"$outputPath`""
} else {
    Write-Error "ffmpeg 转换失败，请检查上方错误信息。"
    exit 1
}
