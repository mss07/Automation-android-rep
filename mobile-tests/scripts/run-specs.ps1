# Runs each spec in its own WDIO process and records a one-line result per spec.
# A fresh process per spec means one broken spec cannot block the others.
#
#   powershell -ExecutionPolicy Bypass -File scripts\run-specs.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\run-specs.ps1 -Only filters,search
param(
    [string]$Only = ''
)

$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$specs = @(
    'home', 'search', 'catalogue', 'library',
    'player', 'account', 'filters', 'filters-sections', 'tiers'
)
# With `powershell -File`, an array parameter arrives as one comma-joined string,
# so split it explicitly (otherwise the filter silently selects nothing).
if ($Only) {
    $wanted = $Only -split ',' | ForEach-Object { $_.Trim() }
    $specs = $specs | Where-Object { $wanted -contains $_ }
}
if (-not $specs) { throw "No specs selected (Only='$Only')" }

$results = Join-Path $root 'spec-results.txt'
Set-Content -Path $results -Value "spec results ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))"

foreach ($name in $specs) {
    $file = "test\specs\$name.spec.js"
    if (-not (Test-Path $file)) { "MISSING $file" | Tee-Object -FilePath $results -Append; continue }

    $t0 = Get-Date
    $log = "logs\$name.txt"
    New-Item -ItemType Directory -Force -Path logs | Out-Null

    $out = cmd /c "node node_modules\@wdio\cli\bin\wdio.js run wdio.conf.js --spec $file 2>&1"
    $code = $LASTEXITCODE
    Set-Content -Path $log -Value $out
    $secs = [int]((Get-Date) - $t0).TotalSeconds

    $pass = 0; $fail = 0; $skip = 0
    $m = ($out | Select-String -Pattern '(\d+) passing' | Select-Object -Last 1)
    if ($m) { $pass = [int]$m.Matches[0].Groups[1].Value }
    $m = ($out | Select-String -Pattern '(\d+) failing' | Select-Object -Last 1)
    if ($m) { $fail = [int]$m.Matches[0].Groups[1].Value }
    $m = ($out | Select-String -Pattern '(\d+) skipped' | Select-Object -Last 1)
    if ($m) { $skip = [int]$m.Matches[0].Groups[1].Value }

    $line = "{0,-10} pass={1,-3} fail={2,-3} skip={3,-3} secs={4,-4} exit={5}" -f $name, $pass, $fail, $skip, $secs, $code
    $line | Tee-Object -FilePath $results -Append

    # Record which cases failed, so nobody has to grep a 17MB log.
    $failed = ($out | Select-String -Pattern '^\s*\[0-0\].*\d\) ' | ForEach-Object {
        ($_.Line -replace '^\s*\[0-0\]\s*', '').Trim()
    }) | Select-Object -First 12
    foreach ($f in $failed) { "    FAILED: $f" | Tee-Object -FilePath $results -Append }
}

"done" | Tee-Object -FilePath $results -Append