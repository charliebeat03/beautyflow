@echo off
setlocal
cd /d "%~dp0"
echo Starting BeautyFlow backend...
call pnpm run dev:backend
endlocal
