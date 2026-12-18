$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (!$env:MONGODB_URI) {
$folder = Join-Path $env:LOCALAPPDATA 'SVM-CRM'
New-Item -ItemType Directory -Force -Path $folder | Out-Null
if (!(Get-NetTCPConnection -LocalPort 27187 -State Listen -ErrorAction SilentlyContinue)) {
Start-Process -WindowStyle Hidden -FilePath 'C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe' -ArgumentList "--dbpath `"$folder`" --bind_ip 127.0.0.1 --port 27187 --logpath `"$folder\mongo.log`" --logappend"
}
}
npm.cmd start
