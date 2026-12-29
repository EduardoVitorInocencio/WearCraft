$ErrorActionPreference = 'Stop'
$pairs = @(
    @('AGENTS.md', 'GEMINI.md'),
    @('frontend/AGENTS.md', 'frontend/GEMINI.md'),
    @('backend/AGENTS.md', 'backend/GEMINI.md')
)
$root = Split-Path -Parent $PSScriptRoot
foreach ($pair in $pairs) {
    $canonical = Join-Path $root $pair[0]
    $mirror = Join-Path $root $pair[1]
    if (-not (Test-Path -LiteralPath $canonical) -or -not (Test-Path -LiteralPath $mirror)) {
        throw "Missing instruction pair: $($pair[0]) / $($pair[1])"
    }
    $canonicalHash = (Get-FileHash -LiteralPath $canonical -Algorithm SHA256).Hash
    $mirrorHash = (Get-FileHash -LiteralPath $mirror -Algorithm SHA256).Hash
    if ($canonicalHash -ne $mirrorHash) {
        throw "Instruction mirror differs: $($pair[0]) / $($pair[1])"
    }
}
Write-Output 'All agent instruction mirrors match.'
