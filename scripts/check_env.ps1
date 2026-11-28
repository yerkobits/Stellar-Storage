Write-Host "Diagnosticando entorno de desarrollo para Soroban..." -ForegroundColor Cyan
Write-Host "----------------------------------------------------"

$missing = @()

if (Get-Command "rustc" -ErrorAction SilentlyContinue) {
    Write-Host "✔ Rust instalado: $(rustc --version)" -ForegroundColor Green
} else {
    $missing += "Rust"
    Write-Host "✘ Rust no encontrado" -ForegroundColor Red
}

if (Get-Command "cargo" -ErrorAction SilentlyContinue) {
    Write-Host "✔ Cargo instalado: $(cargo --version)" -ForegroundColor Green
} else {
    $missing += "Cargo"
    Write-Host "✘ Cargo no encontrado" -ForegroundColor Red
}

if (Get-Command "soroban" -ErrorAction SilentlyContinue) {
    Write-Host "✔ Soroban CLI instalado: $(soroban --version)" -ForegroundColor Green
} else {
    $missing += "Soroban CLI"
    Write-Host "✘ Soroban CLI no encontrado" -ForegroundColor Red
}

Write-Host "----------------------------------------------------"
if ($missing.Count -eq 0) {
    Write-Host "✔ Todo listo para compilar y desplegar." -ForegroundColor Green
} else {
    Write-Host "✘ Faltan herramientas: $($missing -join ', ')" -ForegroundColor Yellow
    Write-Host "Debes instalar Rust y Soroban CLI siguiendo la guía oficial: https://soroban.stellar.org/docs/getting-started/setup" -ForegroundColor Yellow
}
