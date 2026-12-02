$src = 'C:\Users\User\Desktop\math\index.html'
$html = [System.IO.File]::ReadAllText($src)

$styleOpen = $html.IndexOf('<style>')
$styleClose = $html.IndexOf('</style>')
$scriptOpen = $html.IndexOf('<script>')
$scriptClose = $html.IndexOf('</script>')

if ($styleOpen -lt 0 -or $styleClose -lt 0 -or $scriptOpen -lt 0 -or $scriptClose -lt 0) {
  throw 'Could not locate style or script blocks'
}

$css = $html.Substring($styleOpen + 7, $styleClose - ($styleOpen + 7))
$js = $html.Substring($scriptOpen + 8, $scriptClose - ($scriptOpen + 8))

$css = $css.Trim("`r", "`n")
$js = $js.Trim("`r", "`n")

[System.IO.File]::WriteAllText('C:\Users\User\Desktop\math\style.css', $css + "`r`n")
[System.IO.File]::WriteAllText('C:\Users\User\Desktop\math\script.js', $js + "`r`n")

$before = $html.Substring(0, $styleOpen)
$between = $html.Substring($styleClose + 8, $scriptOpen - ($styleClose + 8))
$after = $html.Substring($scriptClose + 9)

$newHtml = $before + '<link rel="stylesheet" href="style.css">' + $between + '<script src="script.js"></script>' + $after
[System.IO.File]::WriteAllText($src, $newHtml)

Write-Output ("css chars: " + $css.Length)
Write-Output ("js chars: " + $js.Length)
Write-Output ("html chars: " + $newHtml.Length)