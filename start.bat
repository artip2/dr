@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Поздравление для Тани

echo Запускаю сайт-поздравление для Тани...

where py >nul 2>nul
if %errorlevel%==0 (
    set "PYTHON_CMD=py"
) else (
    where python >nul 2>nul
    if errorlevel 1 (
        echo Не найден Python. Установи Python 3 и повтори запуск.
        pause
        exit /b 1
    )
    set "PYTHON_CMD=python"
)

REM Сначала запускаем локальный сервер в отдельном свернутом окне.
start "Tanya Birthday Server" /min cmd /c "cd /d ""%~dp0"" && %PYTHON_CMD% -m http.server 8000"

echo Ожидаю запуска локального сервера...
timeout /t 2 /nobreak >nul

REM Проверяем, что сервер отвечает, прежде чем открывать браузер.
powershell -NoProfile -Command "$ok=$false; for($i=0; $i -lt 15; $i++){ try { Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:8000/' -TimeoutSec 1 | Out-Null; $ok=$true; break } catch { Start-Sleep -Milliseconds 500 } }; if(-not $ok){ exit 1 }"
if errorlevel 1 (
    echo Не удалось запустить сервер на порту 8000. Возможно, порт уже занят.
    echo Закрой другое окно с сервером сайта и попробуй снова.
    pause
    exit /b 1
)

start "" "http://127.0.0.1:8000/"
echo Сайт открыт. Окно сервера можно свернуть, но не закрывай его.
pause
