@echo off
cd /d "%~dp0"
if not exist "node_modules\" (
  echo 正在安裝預覽所需套件...
  call npm install
)
echo 開啟暖伴正式首頁（開發模式）...
call npm run dev
