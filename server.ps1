$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8765
$mime = @{
  '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.json'='application/json; charset=utf-8'; '.webmanifest'='application/manifest+json; charset=utf-8';
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.txt'='text/plain; charset=utf-8'
}
$prefix = 'http://127.0.0.1:' + $port + '/'
if (-not (Test-Path -LiteralPath (Join-Path $root 'index.html'))) { Write-Host 'index.html was not found next to this script.'; exit 1 }
try {
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add($prefix)
  $listener.Start()
} catch {
  Write-Host ('Port ' + $port + ' is busy or blocked. Close other servers or edit $port in this file.')
  exit 1
}
Write-Host ('Madar is running at ' + $prefix)
Write-Host 'Press Ctrl+C to stop the server.'
Start-Process $prefix
while ($true) {
  $ctx = $listener.GetContext()
  $req = $ctx.Request; $res = $ctx.Response
  $rel = $req.Url.LocalPath.TrimStart('/')
  if ($rel -eq '') { $rel = 'index.html' }
  if ($req.Url.LocalPath.Contains('..')) { $rel = '__blocked__' }
  $path = Join-Path $root ($rel -replace '/', '\')
  if ($rel -ne '__blocked__' -and (Test-Path -LiteralPath $path -PathType Leaf)) {
    $ext = [System.IO.Path]::GetExtension($path).ToLower()
    $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $res.ContentType = $type
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $body = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
    $res.StatusCode = 404
    $res.ContentType = 'text/plain; charset=utf-8'
    $res.ContentLength64 = $body.Length
    $res.OutputStream.Write($body, 0, $body.Length)
  }
  $res.OutputStream.Close()
}
