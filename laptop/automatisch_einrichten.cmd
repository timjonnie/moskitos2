@echo off
chcp 65001 >nul
setlocal
title Moskitos 2 - automatischen Abruf einrichten
rem ---------------------------------------------------------------------------------------------
rem  Richtet in der Windows-Aufgabenplanung einen Abruf montags und donnerstags um 20:00 Uhr ein.
rem  War der Laptop zu der Zeit aus, läuft der Abruf, sobald er wieder an ist und Internet hat.
rem  Wieder entfernen:  automatisch_einrichten.cmd entfernen
rem ---------------------------------------------------------------------------------------------
if /i "%~1"=="entfernen" (
  schtasks /delete /tn "Moskitos2 Spielberichte" /f
  echo Automatischer Abruf entfernt.
  pause
  exit /b 0
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$a=New-ScheduledTaskAction -Execute '%~dp0spielberichte_abrufen.cmd' -Argument 'auto' -WorkingDirectory '%~dp0'; $t=New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday,Thursday -At 20:00; $s=New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1); Register-ScheduledTask -TaskName 'Moskitos2 Spielberichte' -Action $a -Trigger $t -Settings $s -Description 'Spielberichte von handball360 holen und nach GitHub hochladen' -Force | Out-Null"
if errorlevel 1 (
  echo [!] Einrichten hat nicht geklappt - siehe Meldung oben.
) else (
  echo Eingerichtet: Montag und Donnerstag um 20:00 Uhr.
  echo Zu sehen in der Windows-Aufgabenplanung unter "Moskitos2 Spielberichte".
)
pause
