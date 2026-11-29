@echo off
chcp 65001 >nul
setlocal
title Moskitos 2 - Spielberichte abrufen
rem ---------------------------------------------------------------------------------------------
rem  Holt die Spielberichte von handball360 auf diesem Rechner (handball360 sperrt den Abruf von
rem  GitHub aus) und lädt die neuen Daten nach GitHub hoch. Die Website aktualisiert sich danach
rem  von selbst. Doppelklick genügt. Optionen:  auto = ohne "Taste drücken" am Ende (Aufgabenplanung)
rem                                            voll = alle Berichte neu lesen
rem ---------------------------------------------------------------------------------------------
cd /d "%~dp0.."
set "AUTO="
if /i "%~1"=="auto" set "AUTO=1"
if /i "%~2"=="auto" set "AUTO=1"
if /i "%~1"=="voll" set "VOLL=1"
if /i "%~2"=="voll" set "VOLL=1"

where git >nul 2>nul || (echo [!] Git fehlt. Bitte "Git for Windows" installieren: https://git-scm.com/download/win & goto fehler)
where node >nul 2>nul || (echo [!] Node.js fehlt. Bitte die LTS-Version installieren: https://nodejs.org & goto fehler)

echo.
echo === 1/4  Aktuellen Stand von GitHub holen
git checkout -q main || goto fehler
git pull -q --rebase --autostash || goto fehler

echo === 2/4  PDF-Leser vorbereiten - nur beim ersten Mal
if not exist "node_modules\pdfjs-dist\package.json" call npm install --no-save --no-audit --no-fund pdfjs-dist@3.11.174
if not exist "node_modules\pdfjs-dist\package.json" goto fehler

echo === 3/4  Spielberichte bei handball360 abrufen - dauert ein paar Minuten
node spielberichte_abruf.js
if errorlevel 1 goto fehler

echo === 4/4  Neue Daten zu GitHub hochladen
git add gegner_daten.json
git diff --cached --quiet
if not errorlevel 1 goto nichts
git -c user.name="Gegneranalyse-Bot (Laptop)" -c user.email="bot@users.noreply.github.com" commit -q -m "Spielberichte %DATE% (Laptop)" || goto fehler
git push -q
if errorlevel 1 git pull -q --rebase --autostash && git push -q
if errorlevel 1 goto fehler
echo.
echo Fertig! Die Website ist in 1 bis 2 Minuten aktualisiert.
goto ende

:nichts
echo Keine Änderungen - nichts hochzuladen.
goto ende

:fehler
echo.
echo [!] Abgebrochen - siehe Meldung oben. Am besten das Fenster abfotografieren.
if not defined AUTO pause
exit /b 1

:ende
if not defined AUTO pause
exit /b 0
