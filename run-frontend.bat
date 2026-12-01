@echo off
setlocal
cd /d "%~dp0"
echo Starting BeautyFlow frontend...
call pnpm run dev:frontend
endlocal
