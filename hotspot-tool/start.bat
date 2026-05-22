@echo off
echo ========================================
echo   热点选题工具 - 启动中...
echo ========================================

echo.
echo [1/2] 启动后端服务 (FastAPI)...
start "热点选题-后端" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt -q && python main.py"

echo [2/2] 启动前端服务 (Vite)...
start "热点选题-前端" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo 后端: http://localhost:8001
echo 前端: http://localhost:3000
echo.
echo 按任意键退出...
pause >nul
