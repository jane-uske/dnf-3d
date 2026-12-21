$ErrorActionPreference="Stop"
$source=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../../teaser/pocket/归风战记')).Path
$deliver=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../../../outputs')).Path
$target=Join-Path $deliver '归风战记-预告与游戏.zip'
$staged=Join-Path (Split-Path -Parent $source) ([System.IO.Path]::GetRandomFileName()+'.zip')
[System.IO.Compression.ZipFile]::CreateFromDirectory($source,$staged,[System.IO.Compression.CompressionLevel]::Optimal,$true,[System.Text.Encoding]::UTF8)
$archive=[System.IO.Compression.ZipFile]::OpenRead($staged)
try {
  if($archive.Entries.Count -ne 8){throw "Unexpected number of entries"}
  foreach($entry in $archive.Entries){
    $src=Join-Path (Split-Path -Parent $source) $entry.FullName
    $file=[System.IO.File]::OpenRead($src)
    $part=$entry.Open()
    try {
      if($file.Length -ne $entry.Length){throw 'Size mismatch'}
      $a=(Get-FileHash -InputStream $file -Algorithm SHA256).Hash
      $b=(Get-FileHash -InputStream $part -Algorithm SHA256).Hash
      if ($a -ne $b){throw 'Content mismatch'}
      Write-Output $entry.FullName
    } finally {$part.Dispose();$file.Dispose()}
  }
}finally{$archive.Dispose()}
Copy-Item -LiteralPath $staged -Destination $target
Get-Item -LiteralPath $target | Select-Object Name,Length
