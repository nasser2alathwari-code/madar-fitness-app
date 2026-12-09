$ErrorActionPreference="Continue"
# Bulk fetch exercise frames from the free-exercise-db repository (Unlicense) via the GitHub connector.
$root = (Get-ChildItem -LiteralPath "C:\Users\Vector\Desktop" -Directory | Where-Object { Test-Path (Join-Path $_.FullName "assets\i18n.js") } | Select-Object -First 1).FullName
$media = Join-Path $root "media"
if (-not (Test-Path $media)) { New-Item -ItemType Directory -Path $media | Out-Null }
$slugsFile = Join-Path $env:TEMP "media-slugs.txt"
if (-not (Test-Path $slugsFile)) { Write-Output "slugs file missing: $slugsFile"; exit 1 }
$ok=0; $fail=@()
foreach ($slug in (Get-Content -LiteralPath $slugsFile)) {
  $slug = $slug.Trim(); if (-not $slug) { continue }
  foreach ($frame in @("0","1")) {
    $argsFile = Join-Path $env:TEMP "fb-frame.json"
    $j = @{ owner="yuhonas"; repo="free-exercise-db"; path=("exercises/" + $slug + "/" + $frame + ".jpg") } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($argsFile, $j, (New-Object System.Text.UTF8Encoding $false))
    $outFile = Join-Path $env:TEMP "fb-frame-out.json"
    mcode-tools connector call connector__github__get_file_contents --args-file $argsFile | Out-File -FilePath $outFile -Encoding utf8
    try {
      $raw = Get-Content -LiteralPath $outFile -Raw | ConvertFrom-Json
      $blob = $null
      foreach ($it in $raw) { if ($it.type -eq "resource" -and $it.resource -and $it.resource.blob) { $blob = $it.resource.blob } }
      if ($blob) {
        $bytes = [Convert]::FromBase64String(($blob -replace "\s",""))
        $name = if ($frame -eq "0") { $slug + ".jpg" } else { $slug + "-1.jpg" }
        [IO.File]::WriteAllBytes((Join-Path $media $name), $bytes)
        $ok++
      } else { $fail += ($slug + "/" + $frame) }
    } catch { $fail += ($slug + "/" + $frame) }
  }
}
Write-Output ("downloaded=" + $ok + " failed=" + $fail.Count)
$sz = (Get-ChildItem -LiteralPath $media | Measure-Object -Property Length -Sum)
Write-Output ("files=" + $sz.Count + " totalMB=" + [math]::Round($sz.Sum/1MB,2))
