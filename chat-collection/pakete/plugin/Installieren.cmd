@echo off
chcp 65001 >nul
rem Chat Collection OBS-Plugin installieren (OBS 33+, neuer Plugin-Ort in ProgramData)
net session >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
rem Sprache: Deutsch auf deutschem Windows, sonst Englisch / language: German on German Windows, otherwise English
set "DE="
for /f %%l in ('powershell -NoProfile -Command "(Get-UICulture).TwoLetterISOLanguageName"') do if /i "%%l"=="de" set "DE=1"
set "ZIEL=%ProgramData%\obs-studio\plugins\chat-collection"
set "OBS=%ProgramFiles%\obs-studio"
if not exist "%OBS%\bin\64bit\obs64.exe" set "OBS="
set "OBSVER=0"
if defined OBS for /f %%v in ('powershell -NoProfile -Command "(Get-Item '%ProgramFiles%\obs-studio\bin\64bit\obs64.exe').VersionInfo.FileMajorPart"') do set "OBSVER=%%v"
if defined OBS if %OBSVER% GTR 0 if %OBSVER% LSS 33 (
  if defined DE echo Gefunden: OBS %OBSVER%. Dieses Plugin braucht OBS 33 oder neuer.
  if defined DE echo Bitte zuerst OBS aktualisieren: https://obsproject.com
  if not defined DE echo Found: OBS %OBSVER%. This plugin needs OBS 33 or newer.
  if not defined DE echo Please update OBS first: https://obsproject.com
  pause
  exit /b 1
)
tasklist /fi "imagename eq obs64.exe" | find /i "obs64.exe" >nul
if not errorlevel 1 (
  if defined DE echo Bitte zuerst OBS schliessen und dann erneut starten.
  if not defined DE echo Please close OBS first and then start this file again.
  pause
  exit /b 1
)
rem Alte Installation am veralteten Ort (OBS-Programmordner) entfernen
if defined OBS if exist "%OBS%\obs-plugins\64bit\chat-collection.dll" del /f /q "%OBS%\obs-plugins\64bit\chat-collection.dll"
if defined OBS if exist "%OBS%\data\obs-plugins\chat-collection" rmdir /s /q "%OBS%\data\obs-plugins\chat-collection"

if exist "%ZIEL%" rmdir /s /q "%ZIEL%"
xcopy /E /I /Y "%~dp0plugins\chat-collection" "%ZIEL%" >nul
if errorlevel 1 (
  if defined DE echo Kopieren fehlgeschlagen.
  if not defined DE echo Copying failed.
  pause
  exit /b 1
)
echo.
if defined DE echo Fertig. Chat Collection ist installiert in:
if not defined DE echo Done. Chat Collection is installed in:
echo   %ZIEL%
if defined DE echo Deine Daten liegen in: %APPDATA%\ChatCollection\daten
if not defined DE echo Your data is in: %APPDATA%\ChatCollection\daten
echo.
pause
