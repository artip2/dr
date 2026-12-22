@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Запускаю поздравление для Тани...
echo Не закрывай это окно, пока открыт сайт.
start "" http://127.0.0.1:8000
where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server 8000
) else (
  python -m http.server 8000
)
pause
