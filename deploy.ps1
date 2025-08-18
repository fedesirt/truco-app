# Script de deploy automático para Truco App
Write-Host "INICIANDO DEPLOY AUTOMATICO..." -ForegroundColor Green

# 1. Verificar estado de Git
Write-Host "Verificando estado de Git..." -ForegroundColor Yellow
git status

# 2. Agregar todos los archivos
Write-Host "Agregando archivos..." -ForegroundColor Yellow
git add .

# 3. Commit de los cambios
Write-Host "Haciendo commit..." -ForegroundColor Yellow
git commit -m "Deploy automatico - Configuracion Vercel completa"

# 4. Push a GitHub
Write-Host "Subiendo a GitHub..." -ForegroundColor Yellow
git push origin main

Write-Host "DEPLOY COMPLETADO!" -ForegroundColor Green
Write-Host "Ahora ve a Vercel y haz un nuevo deploy" -ForegroundColor Cyan
Write-Host "Tu app estara lista para Google Play Store" -ForegroundColor Cyan
