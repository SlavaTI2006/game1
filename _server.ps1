$root = 'C:\Users\User\Desktop\math'
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add('http://127.0.0.1:8765/')
$listener.Start()
Write-Output 'SERVER_READY'
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $req = $ctx.Request
      $res = $ctx.Response
      $url = $req.Url.AbsolutePath
      if ($url -eq '/' -or $url -eq '') { $url = '/index.html' }
      $path = [System.IO.Path]::GetFullPath((Join-Path $root ($url.TrimStart('/').Replace('/', '\'))))
      if (-not $path.StartsWith([System.IO.Path]::GetFullPath($root))) {
        $res.StatusCode = 403; $res.Close(); continue
      }
      if ([System.IO.File]::Exists($path)) {
        $bytes = [System.IO.File]::ReadAllBytes($path)
        $ext = [System.IO.Path]::GetExtension($path).ToLower()
        $mime = @{'.html'='text/html; charset=utf-8'; '.js'='application/javascript'; '.css'='text/css'}[[string]$ext]
        if (-not $mime) { $mime = 'application/octet-stream' }
        $res.ContentType = $mime
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $res.StatusCode = 404
      }
    } catch {
      try { $ctx.Response.StatusCode = 500 } catch {}
    } finally {
      try { $ctx.Response.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}