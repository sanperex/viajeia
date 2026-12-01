@echo off
REM ViajaIA: inicia backend (FastAPI :8000) y frontend (Vite :5173) en dos ventanas.
chcp 65001 >nul
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo [1/3] Creando entorno virtual de Python...
    python -m venv .venv || goto :error
)

".venv\Scripts\python.exe" -c "import uvicorn, fastapi, sklearn" 2>nul
if errorlevel 1 (
    echo [2/3] Instalando dependencias de Python...
    ".venv\Scripts\python.exe" -m pip install -r requirements.txt || goto :error
)

if not exist "src\frontend\node_modules" (
    echo [3/3] Instalando dependencias del frontend...
    call npm --prefix src/frontend install || goto :error
)

if not exist "models\intent_classifier.joblib" (
    echo Entrenando modelos por primera vez...
    ".venv\Scripts\python.exe" -m src.ml_core.train_models || goto :error
)

echo Iniciando backend en http://localhost:8000 ...
start "ViajaIA Backend" cmd /k ".venv\Scripts\python.exe -m uvicorn src.backend.main:app --reload --port 8000"

echo Iniciando frontend en http://localhost:5173 ...
start "ViajaIA Frontend" cmd /k "npm --prefix src/frontend run dev"

timeout /t 6 /nobreak >nul
start "" http://localhost:5173
echo Listo. Cierra las ventanas "ViajaIA Backend" y "ViajaIA Frontend" para apagar todo.
exit /b 0

:error
echo.
echo Hubo un error. Revisa el mensaje de arriba.
pause
exit /b 1
