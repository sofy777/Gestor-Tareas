param(
  [switch]$NoFrontend,
  [switch]$NoBackend
)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"

$jobs = @()

if (-not $NoBackend) {
  Write-Host "=== Iniciando backend (NestJS) ===" -ForegroundColor Cyan
  $jobBack = Start-Job -ScriptBlock {
    param($dir)
    Set-Location $dir
    npm run start:dev
  } -ArgumentList $backendDir
  $jobs += $jobBack
  Write-Host "Backend iniciado en: http://localhost:3000" -ForegroundColor Green
}

if (-not $NoFrontend) {
  Write-Host "=== Iniciando frontend (Angular) ===" -ForegroundColor Cyan
  $jobFront = Start-Job -ScriptBlock {
    param($dir)
    Set-Location $dir
    npm run start
  } -ArgumentList $frontendDir
  $jobs += $jobFront
  Write-Host "Frontend iniciado en: http://localhost:4200" -ForegroundColor Green
}

Write-Host ""
Write-Host "Presiona Ctrl+C para detener ambos servicios." -ForegroundColor Yellow
Write-Host ""

try {
  while ($true) {
    $running = $jobs | Where-Object { $_.State -eq 'Running' }
    if ($running.Count -eq 0) { break }

    $running | ForEach-Object {
      $msg = Receive-Job -Job $_ -ErrorAction SilentlyContinue
      if ($msg) { Write-Output $msg }
    }

    Start-Sleep -Milliseconds 500

    if ([Console]::KeyAvailable) {
      $key = [Console]::ReadKey($true)
      if ($key.Key -eq 'C' -and $key.Modifiers -eq 'Control') { throw "Ctrl+C" }
    }
  }
}
finally {
  Write-Host "`nDeteniendo servicios..." -ForegroundColor Yellow
  $jobs | Stop-Job -PassThru | Remove-Job
  Write-Host "Servicios detenidos." -ForegroundColor Green
}
