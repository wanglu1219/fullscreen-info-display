@echo off
chcp 65001 >nul 2>&1
title 🍎 macOS应用构建助手 - 一键部署工具

echo.
echo ╔══════════════════════════════════════════════════╗
echo ║     🍎 全屏信息展示程序 - macOS 构建工具         ║
echo ║     macOS Application Build Helper               ║
echo ╚══════════════════════════════════════════════════╝
echo.

:: 检查Git是否安装
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未检测到 Git
    echo    请先安装 Git: https://git-scm.com/downloads
    pause
    exit /b 1
)

:: 检查GitHub CLI (可选)
gh --version >nul 2>&1
if %errorlevel% equ 0 (
    set HAS_GH=1
) else (
    set HAS_GH=0
)

:menu
echo.
echo 请选择操作:
echo ────────────────────────────────
echo [1] 🔧 初始化Git仓库并推送到GitHub
echo [2] 🚀 触发GitHub Actions自动构建macOS应用
echo [3] 📦 创建版本标签并发布正式版
echo [4] 📋 查看当前配置状态
echo [5] ❓ 查看详细使用说明
echo [0] 👋 退出
echo ────────────────────────────────
echo.

set /p choice="请输入选项编号 (0-5): "

if "%choice%"=="1" goto init_git
if "%choice%"=="2" goto trigger_build
if "%choice%"=="3" goto create_release
if "%choice%"=="4" goto check_status
if "%choice%"=="5" goto show_help
if "%choice%"=="0" goto end

echo ⚠️ 无效选项，请重新选择
goto menu

:init_git
echo.
echo ════════════════════════════════════
echo 🔧 步骤1: 初始化Git仓库
echo ════════════════════════════════════
echo.

:: 检查是否已经是Git仓库
if exist .git (
    echo ✅ 当前目录已是Git仓库
    git remote -v
    echo.
    set /p skip_init="是否跳过初始化? (y/n): "
    if /i "%skip_init%"=="y" goto menu
)

:: 初始化Git仓库
echo 📂 正在初始化Git仓库...
git init
git add .
git commit -m "🎉 Initial commit: 全屏信息展示程序 v1.0"

echo.
echo ✅ Git仓库初始化完成！
echo.
echo 💡 下一步:
echo   1. 在 GitHub 上创建新仓库: https://github.com/new
echo   2. 仓库名建议: fullscreen-info-display
echo   3. 创建后运行本工具的选项[2]进行关联
echo.

set /p repo_url="请输入GitHub仓库URL (留空稍后手动添加): "

if not "%repo_url%"=="" (
    echo.
    echo 🔗 正在关联远程仓库...
    git remote add origin %repo_url%
    git branch -M main
    
    echo 📤 正在推送到GitHub...
    git push -u origin main
    
    if %errorlevel% equ 0 (
        echo.
        echo ✅ 推送成功! GitHub Actions将自动开始构建...
    ) else (
        echo.
        echo ❌ 推送失败，请检查网络连接或仓库权限
    )
)

pause
goto menu

:trigger_build
echo.
echo ════════════════════════════════════
echo 🚀 步骤2: 触发macOS自动构建
echo ════════════════════════════════════
echo.

:: 检查是否有远程仓库
git remote get-url origin >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未检测到远程仓库
    echo 请先执行选项[1]初始化并推送代码
    pause
    goto menu
)

echo 📡 正在触发GitHub Actions工作流...

if %HAS_GH% equ 1 (
    echo 使用 GitHub CLI 触发...
    gh workflow run build-macos.yml
    
    if %errorlevel% equ 0 (
        echo ✅ 工作流触发成功!
        echo.
        echo 📊 查看构建状态:
        gh run list --workflow=build-macos.yml --limit=3
    ) else (
        echo ⚠️ GitHub CLI触发失败，请手动在网页端操作
    )
) else (
    echo 💡 请按以下步骤手动触发:
    echo.
    echo   1. 打开GitHub仓库页面
    echo   2. 点击 "Actions" 标签页
    echo   3. 选择 "Build macOS App" 工作流
    echo   4. 点击 "Run workflow" 按钮
    echo   5. 选择 "main" 分支并点击运行
)

echo.
echo ⏱️ 预计构建时间: 5-10分钟
echo 📥 构建完成后可在 Actions 页面下载产物
echo.

pause
goto menu

:create_release
echo.
echo ════════════════════════════════════
echo 📦 步骤3: 创建版本发布
echo ════════════════════════════════════
echo.

if %HAS_GH% equ 0 (
    echo ❌ 需要安装 GitHub CLI 才能创建Release
    echo 安装地址: https://cli.github.com/
    pause
    goto menu
)

echo 请选择发布方式:
echo [1] 创建最新版本标签并发布
echo [2] 手动指定版本号
echo [0] 返回
echo.

set /p release_choice="请选择 (0-2): "

if "%release_choice%"=="0" goto menu
if "%release_choice%"=="1" (
    for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set datetime=%%I
    set tag_name=v1.0.%datetime:~8,6%
)
if "%release_choice%"=="2" (
    set /p tag_name="请输入版本号 (如 v1.0.1): "
)

echo.
echo 🏷️ 正在创建标签: %tag_name%

git tag %tag_name%
git push origin %tag_name%

if %errorlevel% equ 0 (
    echo.
    echo ✅ 标签创建成功!
    echo GitHub Actions将自动构建并创建Release
    echo.
    echo 📥 几分钟后可在此处下载:
    gh release list --limit 3
) else (
    echo ❌ 标签创建失败
)

pause
goto menu

:check_status
echo.
echo ════════════════════════════════════
echo 📋 当前项目状态
echo ════════════════════════════════════
echo.

echo 📁 项目文件:
dir /b *.json *.js *.html *.css *.md 2>nul | findstr /v package-lock
echo.

if exist .git (
    echo 🔗 Git状态:
    git remote -v 2>nul || echo "   无远程仓库"
    echo.
    git status --short 2>nul || echo "   无提交记录"
    echo.
    echo 📊 最近提交:
    git log --oneline -3 2>nul || echo "   无提交历史"
) else (
    echo ⚠️ 尚未初始化Git仓库
)

echo.
echo 🍎 macOS构建配置:
if exist package.json (
    findstr /C:"\"mac\"" package.json >nul && echo "   ✅ package.json 已包含macOS配置" || echo "   ⚠️ 缺少macOS配置"
)
if exist build\entitlements.mac.plist (
    echo "   ✅ entitlements文件已存在"
) else (
    echo "   ⚠️ 缺少entitlements文件"
)
if exist .github\workflows\build-macos.yml (
    echo "   ✅ GitHub Actions工作流已配置"
) else (
    echo "   ⚠️ 缺少GitHub Actions配置"
)

echo.
echo 🖥️ 系统环境:
echo "   Git: 已安装"
if %HAS_GH% equ 1 (
    echo "   GitHub CLI: 已安装"
    gh --version | findstr "gh version"
) else (
    echo "   GitHub CLI: 未安装 (可选)"
)

pause
goto menu

:show_help
echo.
echo ═══════════════════════════════════════════════════
echo 📖 详细使用说明
echo ═══════════════════════════════════════════════════
echo.
echo 🍎 为什么需要这个工具？
echo ─────────────────────────────
echo 由于Apple平台限制，macOS应用只能在macOS系统上构建。
echo 本工具通过GitHub提供的免费CI/CD服务（GitHub Actions），
echo 让您无需Mac电脑也能轻松获得macOS版本的.dmg安装包。
echo.
echo 📋 完整流程说明：
echo ─────────────────────────────
echo.
echo 方式一：自动化流程（推荐）
echo ─────────────────
echo 1️⃣  运行本工具，选择[1]初始化Git仓库
echo 2️⃣  按提示在GitHub创建新仓库
echo 3️⃣  选择[2]推送代码并触发自动构建
echo 4️⃣  等待5-10分钟，在Actions页面下载.dmg文件
echo.
echo 方式二：手动操作
echo ─────────────────
echo 1. 注册GitHub账号（免费）
echo 2. 创建新仓库：https://github.com/new
echo 3. 将代码推送到该仓库
echo 4. 进入仓库 → Actions → Build macOS App → Run workflow
echo 5. 等待构建完成，下载Artifacts中的.dmg文件
echo.
echo 📦 获得的文件：
echo ─────────────────
echo • 全屏信息展示程序-x.x.x.dmg  （推荐分发格式）
echo • 全屏信息展示程序-x.x.x.zip  （备用压缩包）
echo • 全屏信息展示程序.app       （应用程序包）
echo.
echo 💻 macOS安装方法：
echo ─────────────────
echo 1. 下载.dmg文件
echo 2. 双击打开磁盘映像
echo 3. 将应用图标拖动到Applications文件夹
echo 4. 从Launchpad（启动台）打开应用
echo.
echo ⚠️ 首次运行安全提示处理：
echo ─────────────────────────
echo 如果看到"无法验证开发者"提示：
echo 方法A: 系统偏好设置 → 安全性与隐私 → 点击"仍要打开"
echo 方法B: 右键点击应用 → 选择"打开"
echo.
echo 🔧 高级选项：
echo ─────────────────
echo • 创建Release: 选择[3]可生成带版本号的正式发布
echo • 自定义配置: 编辑config.json修改超时时间等参数
echo • 代码签名: 需加入Apple Developer Program ($99/年)
echo.
echo 🌐 相关链接：
echo ─────────────────
echo • GitHub仓库: 需要您自己创建
echo • Electron文档: https://www.electronjs.org/docs
electron-builder文档: https://www.electron.build/
echo.

pause
goto menu

:end
echo.
echo 👋 感谢使用 macOS 构建工具！
echo 如有问题请查看 MACOS_BUILD_GUIDE.md 文档
echo.
timeout /t 3 >nul
