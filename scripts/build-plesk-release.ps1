param([switch]$SkipBuild)

$ErrorActionPreference = 'Stop'

$projectPath = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$outPath = Join-Path $projectPath 'out'
$distPath = Join-Path $projectPath 'dist'
$zipPath = Join-Path $distPath 'efratah-plesk.zip'
$configPath = Join-Path $projectPath 'public\api\config.php'

Push-Location $projectPath
try {
    if (-not (Test-Path -LiteralPath $configPath)) {
        throw 'Production config is missing: public\api\config.php'
    }
    $configText = Get-Content -LiteralPath $configPath -Raw
    if ($configText -match 'CHANGE_ME') {
        throw 'Production config still contains CHANGE_ME placeholders.'
    }

    if (-not $SkipBuild) {
        & npm.cmd run lint
        if ($LASTEXITCODE -ne 0) { throw 'Lint failed.' }

        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) { throw 'Production build failed.' }
    }

    $required = @(
        'index.html',
        '.htaccess',
        'admin\index.php',
        'admin\account.php',
        'admin\recover.php',
        'admin\assets\admin.js',
        'admin\setup\index.html',
        'api\config.example.php',
        'api\config.php',
        'api\content.php',
        'api\install.php',
        'api\lib\bootstrap.php',
        'api\lib\schema.sql'
    )
    foreach ($relativePath in $required) {
        $candidate = Join-Path $outPath $relativePath
        if (-not (Test-Path -LiteralPath $candidate)) {
            throw "Release file is missing: $relativePath"
        }
    }

    if (-not (Test-Path -LiteralPath $distPath)) {
        New-Item -ItemType Directory -Path $distPath | Out-Null
    }
    if (Test-Path -LiteralPath $zipPath) {
        Remove-Item -LiteralPath $zipPath -Force
    }

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [System.IO.Compression.ZipFile]::Open(
        $zipPath,
        [System.IO.Compression.ZipArchiveMode]::Create
    )
    try {
        $files = [System.IO.Directory]::GetFiles(
            $outPath,
            '*',
            [System.IO.SearchOption]::AllDirectories
        )
        foreach ($file in $files) {
            $entryName = $file.Substring($outPath.Length).TrimStart('\').Replace('\', '/')
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive,
                $file,
                $entryName,
                [System.IO.Compression.CompressionLevel]::Optimal
            ) | Out-Null
        }
    } finally {
        $archive.Dispose()
    }

    Write-Host "Plesk release created: $zipPath"
} finally {
    Pop-Location
}
