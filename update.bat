@echo off
rem ============================================================
rem  Hoc cung be - cap nhat phien ban va dua len GitHub Pages
rem  Cach dung: sua app trong thu muc nay, nhap dup vao update.bat,
rem  go noi dung cap nhat, Enter, roi go y de dong y.
rem    update.bat         -> 3.4.0 -> 3.4.1 (sua loi, cap nhat nho)
rem    update.bat minor   -> 3.4.x -> 3.5.0 (tinh nang moi)
rem    update.bat major   -> 3.x.x -> 4.0.0
rem ============================================================
chcp 65001 >nul
setlocal
title Cap nhat app Hoc cung be
cd /d "%~dp0"
set "BUMP=%~1"
if "%BUMP%"=="" set "BUMP=patch"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\release.ps1" -Bump %BUMP%
if errorlevel 1 (
  echo.
  echo [LOI] Cap nhat KHONG thanh cong. Xem thong bao o tren.
) else (
  echo.
  echo [OK] Da dua ban moi len https://vanthuckma.github.io/hoc-cung-be/
)
echo.
pause
