@echo off
:: 关闭命令回显

:: 1. 启动 node server.js（打开新命令行窗口）
start cmd /k "cd /d E:\localserver && node server.js"

:: start cmd /k → 打开新的命令行窗口，并保持窗口不关闭；
:: cd /d 文件夹路径 ；
:: && → 执行完前一个命令后，再执行后一个命令。

:: 2. 启动 C++ HikCam程序
start cmd /k "D:\c++xx\HikCam\x64\Debug\HikCam.exe"


::等待前两步启动完成
timeout /t 5 /nobreak >nul

:: 切换到前端项目根目录
cd /d "F:\Digtal Twin\gear_twin\gear_digtalTwin"

:: 启动 Vite 服务
start cmd /k "npm run dev"

:: 等待服务启动
timeout /t 2 /nobreak >nul

:: 打开浏览器访问项目
start http://localhost:5173
