# 🍎 macOS 应用程序 - 完整构建指南

## ⚡ 快速开始（3步获得macOS应用）

### 方式一：使用一键工具（推荐⭐）

**双击运行：** [build-macos.bat](build-macos.bat)

按照提示操作即可，无需任何技术背景！

---

### 方式二：手动操作（5分钟）

#### 第1️⃣ 步：准备GitHub仓库

1. **注册/登录 GitHub**（免费）
   - 访问：https://github.com
   - 如果没有账号，点击 "Sign up" 注册

2. **创建新仓库**
   - 点击右上角 "+" → "New repository"
   - Repository name: `fullscreen-info-display` （或自定义）
   - 选择 **Private**（私有）或 Public（公开）
   - ❌ 不要勾选 "Add a README file"
   - 点击 **Create repository**

---

#### 第2️⃣ 步：推送代码到GitHub

在项目目录打开命令行（或PowerShell），执行：

```bash
# 1. 初始化Git仓库
git init

# 2. 添加所有文件
git add .

# 3. 创建首次提交
git commit -m "Initial commit: 全屏信息展示程序 v1.0"

# 4. 关联远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/fullscreen-info-display.git

# 5. 推送代码
git branch -M main
git push -u origin main
```

**提示：** 如果提示输入用户名密码，请使用 GitHub Personal Access Token

---

#### 第3️⃣ 步：触发自动构建

**方法A：自动触发（推荐）✨**

代码推送后，GitHub Actions 会**自动开始构建**！

1. 访问仓库页面：`https://github.com/你的用户名/fullscreen-info-display`
2. 点击顶部 **Actions** 标签页
3. 你会看到 "Build macOS App" 工作流正在运行
4. 等待 **5-10分钟**

**方法B：手动触发**

1. 进入 **Actions** 页面
2. 左侧选择 **"Build macOS App"** 工作流
3. 点击右侧 **"Run workflow"** 按钮
4. 选择分支 `main`
5. 点击绿色 **"Run workflow"** 按钮

---

#### 第4️⃣ 步：下载macOS安装包

构建完成后（约5-10分钟）：

1. 在 **Actions** 页面点击最新的构建记录
2. 滚动页面到底部找到 **"Artifacts"** 区域
3. 点击 **`fullscreen-info-display-macOS-xxx.zip`** 下载
4. 解压得到：
   - 📦 **`全屏信息展示程序-1.0.0.dmg`** ← **这就是你要的！**
   - 📦 **`全屏信息展示程序-1.0.0.zip`** (备用)

🎉 **恭喜！你现在拥有macOS版本的应用程序了！**

---

## 📖 详细说明

### 🔧 为什么不能在Windows上直接构建？

**技术限制说明：**

| 平台 | 能否构建Windows | 能否构建macOS | 原因 |
|------|----------------|---------------|------|
| Windows | ✅ 可以 | ❌ 不行 | Apple要求使用macOS工具链 |
| macOS | ✅ 可以 | ✅ 可以 | 可交叉编译所有平台 |
| Linux | ✅ 可以 | ✅ 可以 | 需要额外配置 |

**Apple的限制：**
- macOS 应用必须使用 Apple 的代码签名工具
- 需要特定的 SDK 和框架
- 这些工具只在 macOS 系统上可用

**解决方案：**
- 使用 **GitHub Actions** 提供的免费 macOS 虚拟机
- 无需自己拥有 Mac 电脑
- 完全免费，每月有充足的使用额度

---

### 🏗️ 构建系统工作原理

```
┌─────────────┐    推送代码     ┌──────────────────┐
│  你的电脑    │ ────────────▶ │   GitHub 仓库      │
│ (Windows)   │               │                   │
└─────────────┘               └────────┬─────────┘
                                       │
                                       ▼
                              ┌──────────────────┐
                              │  GitHub Actions   │
                              │  (macOS虚拟机)    │
                              │                   │
                              │  1. 安装Node.js   │
                              │  2. npm install   │
                              │  3. electron-     │
                              │     builder --mac │
                              │  4. 生成 .dmg文件 │
                              └────────┬─────────┘
                                       │
                                       ▼
                              ┌──────────────────┐
                              │  下载 .dmg 文件   │
                              │  到你的Mac电脑    │
                              └──────────────────┘
```

---

### 📦 构建产物说明

构建完成后会生成以下文件：

| 文件类型 | 文件名示例 | 大小 | 用途 |
|---------|-----------|------|------|
| **DMG磁盘映像** | `全屏信息展示程序-1.0.0.dmg` | ~80MB | **推荐分发格式** |
| ZIP压缩包 | `全屏信息展示程序-1.0.0.zip` | ~75MB | 备用格式 |
| 应用程序包 | `全屏信息展示程序.app` | ~70MB | 内部可执行文件 |

**推荐使用 DMG 格式**，因为：
- ✅ macOS 用户熟悉的安装方式
- ✅ 自动验证文件完整性
- ✅ 支持代码签名（如果配置了的话）

---

## 💻 macOS 安装指南

### 方法一：从DMG安装（标准方式）

```bash
1. 双击 .dmg 文件打开
2. 会看到安装窗口，显示应用图标和Applications文件夹
3. 将应用图标拖动到 Applications 文件夹
4. 等待复制完成（几秒钟）
5. 从 Launchpad（启动台）或 Applications 文件夹打开应用
```

**图形化步骤：**

```
┌─────────────────────────────────┐
│  全屏信息展示程序                 │
│                                 │
│  ┌─────────┐       ┌─────────┐  │
│  │  🎬 App  │  ──▶  │ Apps    │  │
│  │  图标    │  拖动  │ 文件夹  │  │
│  └─────────┘       └─────────┘  │
│                                 │
└─────────────────────────────────┘
```

---

### 方法二：从ZIP安装（快速方式）

```bash
1. 解压 .zip 文件
2. 将 .app 文件拖动到 Applications 文件夹
3. 完成！
```

---

## ⚠️ 首次运行处理

### 安全提示："无法验证开发者"

由于我们的应用没有经过 Apple 公证（需要付费$99/年），首次运行时会看到安全提示。

#### 解决方案 A：通过系统设置允许（推荐）

```
1. 打开 "系统偏好设置" (System Preferences)
2. 点击 "安全性与隐私" (Security & Privacy)
3. 切换到 "通用" (General) 标签
4. 在底部看到提示："已阻止使用"全屏信息展示程序""
5. 点击 "仍要打开" (Open Anyway) 按钮
6. 再次点击应用，选择 "打开"
```

#### 解决方案 B：右键打开

```bash
1. 在 Finder 中找到应用（在 Applications 文件夹）
2. 右键点击应用图标
3. 按住 Option 键（可选），选择 "打开"
4. 在弹出对话框中点击 "打开"
```

#### 为什么会有这个提示？

这是 macOS 的安全机制 Gatekeeper，用于保护用户免受恶意软件侵害。未签名或未公证的应用都会触发此提示。**完全正常，不影响使用！**

---

## 🔄 版本发布流程

### 创建正式版本（带版本号）

#### 方法一：使用 Git 标签（推荐）

```bash
# 1. 创建版本标签
git tag v1.0.0

# 2. 推送标签到GitHub
git push origin v1.0.0

# 3. GitHub Actions 自动构建并创建 Release
# 几分钟后访问：https://github.com/你的用户名/fullscreen-info-display/releases
```

#### 方法二：使用一键工具

运行 `build-macos.bat`，选择选项 `[3]` 创建Release

#### 方法三：GitHub 网页端手动创建

1. 进入仓库主页
2. 点击右侧 **"Releases"** → **"Create a new release"**
3. 点击 **"Choose a tag"** 输入版本号（如 `v1.0.0`）
4. 填写 Release title 和 Description
5. 上传已构建的 `.dmg` 和 `.zip` 文件（如果有）
6. 点击 **"Publish release"**

---

## 🛠️ 高级配置

### 自定义构建参数

编辑 [package.json](package.json) 中的 `build.mac` 部分：

```json
{
  "build": {
    "mac": {
      "target": ["dmg", "zip"],           // 输出格式
      "icon": "icon.icns",                // 应用图标
      "category": "public.app-category.entertainment", // 分类
      "hardenedRuntime": true,             // 启用增强安全
      "minimumSystemVersion": "10.13"      // 最低系统版本
    },
    "dmg": {
      "title": "安装 全屏信息展示程序",     // DMG窗口标题
      "background": "background.png",     // 自定义背景图
      "window": {
        "width": 650,
        "height": 400
      }
    }
  }
}
```

### 配置代码签名（可选）

**前提条件：**
- 加入 Apple Developer Program ($99/年)
- 获得 Developer ID 证书

**配置步骤：**

1. 导出证书为 `.p12` 文件
2. 设置环境变量（或在CI中配置Secrets）：

```bash
export CSC_LINK=path/to/certificate.p12
export CSC_KEY_PASSWORD=your-password
```

3. 更新 [package.json](package.json)：

```json
{
  "build": {
    "mac": {
      "identity": "Developer ID Application: Your Name (TEAM_ID)",
      "hardenedRuntime": true,
      "gatekeeperAssess": false,
      "entitlements": "build/entitlements.mac.plist",
      "entitlementsInherit": "build/entitlements.mac.plist"
    }
  }
}
```

**签名后的好处：**
- ✅ 用户不会看到安全警告
- ✅ 可以上传到 Mac App Store
- ✅ 支持自动更新功能

---

## 🐛 故障排查

### 问题1：GitHub Actions 构建失败

**可能原因：**
- package.json 格式错误
- 缺少必要文件（如 entitlements.plist）
- Node.js 版本不兼容

**排查步骤：**
1. 查看 Actions 页面的错误日志
2. 检查本地是否能正常执行 `npm install`
3. 确认所有配置文件都存在

**常见错误及解决：**

| 错误信息 | 原因 | 解决方法 |
|---------|------|---------|
| `Unexpected token in JSON` | package.json 有语法错误 | 使用JSON校验器检查 |
| `Cannot find module` | 缺少依赖 | 运行 `npm install` 后重新提交 |
| `Code signing failed` | 证书配置错误 | 移除签名相关配置 |

---

### 问题2：构建成功但无法下载产物

**解决方法：**
1. 确认你登录了正确的 GitHub 账号
2. 检查仓库权限（是否为私有仓库且无访问权限）
3. 尝试重新运行工作流
4. 清除浏览器缓存后重试

---

### 问题3：DMG文件无法打开

**可能原因：**
- 下载不完整（文件损坏）
- macOS 版本过低

**解决方法：**
1. 重新下载 DMG 文件
2. 检查 macOS 版本是否 >= 10.13
3. 尝试使用 ZIP 版本代替

---

### 问题4：应用启动后崩溃

**排查步骤：**
1. 打开终端（Terminal）
2. 直接运行应用查看错误输出：
   ```bash
   /Applications/全屏信息展示程序.app/Contents/MacOS/全屏信息展示程序
   ```
3. 查看控制台日志：
   ```bash
   log show --predicate 'process == "全屏信息展示程序"' --last 5m
   ```

---

## 📊 性能优化建议

### 减小包体积

当前 DMG 大小约 **80MB**（包含完整的 Electron 运行时），可通过以下方式优化：

1. **使用 asar 归档**（默认已启用）
2. **排除不必要的文件**：
   ```json
   // package.json
   "build": {
     "files": [
       "**/*",
       "!dist/**",
       "!node_modules/.cache/**",
       "!*.md"
     ]
   }
   ```
3. **压缩资源文件**（视频、图片等）

---

## 🌐 多平台同时构建

如需同时构建 Windows + macOS，修改 [.github/workflows/build-macos.yml](.github/workflows/build-macos.yml)，添加矩阵策略：

```yaml
jobs:
  build:
    strategy:
      matrix:
        os: [macos-latest, windows-latest]
    
    runs-on: ${{ matrix.os }}
    
    steps:
      - name: Build
        run: |
          if [ "$RUNNER_OS" = "macOS" ]; then
            npm run build:mac
          else
            npm run build:win
          fi
        shell: bash
```

---

## 💰 成本分析

### 使用 GitHub Actions 的费用

| 计划 | 免费额度 | 本项目消耗 | 费用 |
|------|---------|-----------|------|
| **Free** (公开仓库) | 无限分钟 | ~15分钟/次 | **$0** |
| **Free** (私有仓库) | 2000分钟/月 | ~15分钟/次 | **$0** |
| Team | 3000分钟/月 | ~15分钟/次 | $4/月 |
| Enterprise | 50000分钟/月 | ~15分钟/次 | $21/月 |

**结论：对于个人项目，完全免费！** ✅

---

## 📚 相关资源链接

### 官方文档
- [Electron 官方文档](https://www.electronjs.org/docs)
- [electron-builder 文档](https://www.electron.build/)
- [GitHub Actions 文档](https://docs.github.com/en/actions)

### 工具下载
- [Git for Windows](https://git-scm.com/download/win)
- [GitHub CLI](https://cli.github.com/) (可选)
- [Node.js](https://nodejs.org/) (开发时需要)

### 学习资源
- [Electron 快速入门](https://www.electronjs.org/docs/latest/tutorial/quick-start)
- [打包第一个 Electron 应用](https://www.electron.build/tutorial)

---

## ✅ 检查清单

发布新版本前确认：

- [ ] 代码已提交并推送到 GitHub
- [ ] `package.json` 中的版本号已更新
- [ ] `config.json` 配置正确
- [ ] 测试过 Windows 版本功能正常
- [ ] README.md / CHANGELOG.md 已更新（如有）
- [ ] 创建了新的 Git 标签（如需正式发布）

---

## 🆘 获取帮助

遇到问题？

1. **查看本文档的故障排查章节**
2. **检查 GitHub Actions 日志**获取详细错误信息
3. **搜索已知问题**：
   - [electron-builder Issues](https://github.com/electron-userland/electron-builder/issues)
   - [Stack Overflow](https://stackoverflow.com/questions/tagged/electron-builder)
4. **查阅官方文档**（见上方链接）

---

**最后更新时间：2026-05-10**  
**文档版本：v2.0**  
**适用范围：Electron 28+ / macOS 10.13+**

---

## 🎯 总结

### 最快获得 macOS 应用的路径：

```
1️⃣  双击运行 build-macos.bat
2️⃣  按提示创建GitHub仓库并推送
3️⃣  等5-10分钟，下载 .dmg 文件
4️⃣  在Mac上安装使用 ✅
```

**整个过程无需 Mac 电脑，无需付费，完全免费！** 🚀
