# Restrict the deployment package to the verified assets and routing configuration.
$ErrorActionPreference='Stop'
$dir=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../../proof/mobile')).ProviderPath
$site=Join-Path $dir 'site'
$files=Get-Content -Raw -LiteralPath (Join-Path $dir 'files.json') |ConvertFrom-Json
$report=Get-Content -Raw -LiteralPath (Join-Path $dir 'online.json')|ConvertFrom-Json
if($report.errors.Count -ne 0 -or $report.verified.Count -ne ($files.Count-1) -or $report.url -ne 'https://dnf.remi.run/'){throw 'Check the deployment before exporting'}
$expected=@{}
foreach($row in $report.verified){$expected[$row.file]=$row.sha}
$expected['vercel.json']=(Get-FileHash -LiteralPath (Join-Path $site 'vercel.json') -Algorithm SHA256).Hash
$out=Join-Path $PSScriptRoot '../../../outputs/格兰之森-网页部署包.zip'
$mode=[System.IO.Compression.ZipArchiveMode]
$level=[System.IO.Compression.CompressionLevel]
$archive=[System.IO.Compression.ZipFile]::Open($out,$mode::Create)
try{
 foreach($file in $files){
  if(-not $expected.ContainsKey($file) -or $file -notmatch '^(index\.html|manifest\.webmanifest|robots\.txt|vercel\.json|assets/(?!qa)[a-z0-9-]+\.(webp|mp3|js|css|bin|png))$'){throw "Unexpected file $file"}
  $source=Join-Path $site $file
  [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$source,$file,$level::Fastest)
 }
}finally{$archive.Dispose()}
$read=[System.IO.Compression.ZipFile]::OpenRead($out)
try{
 foreach($entry in $read.Entries){
  $stream=$entry.Open()
  try{$hash=[Convert]::ToHexString([System.Security.Cryptography.SHA256]::HashData($stream))}
  finally{$stream.Dispose()}
  if($hash -ne $expected[$entry.FullName]){throw "Archive content mismatch $($entry.FullName)"}
 }
 if($read.Entries.Count -ne $expected.Count){throw 'Entry count mismatch'}
 Write-Output "Verified $($read.Entries.Count) entries"
}finally{$read.Dispose()}
Get-Item -LiteralPath $out |Select-Object Name,Length

