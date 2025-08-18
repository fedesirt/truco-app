# Script de build y deploy completo
Write-Host "BUILDING APP LOCALLY..." -ForegroundColor Green

# 1. Ir al directorio frontend
Set-Location frontend

# 2. Limpiar build anterior
if (Test-Path "build") {
    Remove-Item -Recurse -Force "build"
    Write-Host "Build anterior eliminado" -ForegroundColor Yellow
}

# 3. Instalar dependencias
Write-Host "Instalando dependencias..." -ForegroundColor Yellow
npm install

# 4. Hacer build
Write-Host "Construyendo app..." -ForegroundColor Yellow
npm run build

# 5. Verificar que el build existe
if (Test-Path "build") {
    Write-Host "BUILD EXITOSO!" -ForegroundColor Green
} else {
    Write-Host "ERROR: Build fallo!" -ForegroundColor Red
    exit 1
}

# 6. Volver al directorio raiz
Set-Location ..

# 7. Subir a GitHub
Write-Host "Subiendo a GitHub..." -ForegroundColor Yellow
git add .
git commit -m "Build local exitoso - Deploy a Vercel"
git push origin main

Write-Host "DEPLOY COMPLETADO!" -ForegroundColor Green
Write-Host "Ahora ve a Vercel y haz un nuevo deploy" -ForegroundColor Cyan
