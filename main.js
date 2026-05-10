const { app, BrowserWindow, Tray, Menu, ipcMain, globalShortcut, screen, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let tray = null;
let config = {};
let escPressCount = 0;
let isFullScreen = true;

function loadConfig() {
  const configPath = path.join(__dirname, 'config.json');
  try {
    const configData = fs.readFileSync(configPath, 'utf-8');
    config = JSON.parse(configData);
    console.log('配置文件加载成功:', config);
    return config;
  } catch (error) {
    console.error('配置文件加载失败，使用默认配置:', error.message);
    return {
      url: 'http://criticism.test.xyinde.com/home',
      videoPath: './001.mp4.mp4',
      mouseIdleTimeout: 5000,
      transitionDuration: 1000
    };
  }
}

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: width,
    height: height,
    frame: false,
    fullscreen: true,
    alwaysOnTop: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webviewTag: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.on('leave-full-screen', () => {
    isFullScreen = false;
  });

  mainWindow.on('enter-full-screen', () => {
    isFullScreen = true;
  });
}

function createTray() {
  const iconPath = path.join(__dirname, 'icon.ico');
  
  if (fs.existsSync(iconPath)) {
    tray = new Tray(iconPath);
  } else {
    tray = new Tray(nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAACXBIWXMAAAsTAAALEwEAmpwYAAABFklEQVRYhe2XsU7DMBCGv0VQKgQLYgHsAK2AFwEpgBzACbAEbAEXAEnAEjAAJ+ELiIuLiDh1tYu/uR4ScOee9/5kCEiBqoCfQDvgP6AI3gFLoAN+AL2AG3gFLcAO+AdWAWnAA+gB/AXegC+wC24BW3AD/oAVwF54Ay+AteAQdwC+4Ba4Ax/AraATfgHXAFrsAPewK2gE34BF8Da4BLfwGngFbwCN/BuaAVvAM38DhoBb/wGhgFb/AOGAVv8A4YBX/wDjgFz/AeOAUP8A44BT/wDjhE//AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A44T/wDjhP/AOOE/8A'));
  }

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示主窗口',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
        }
      }
    },
    {
      label: '退出程序',
      click: () => {
        app.quit();
      }
    }
  ]);

  tray.setToolTip('全屏信息展示程序');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    }
  });
}

function setupIPC() {
  ipcMain.handle('get-config', () => {
    return config;
  });

  ipcMain.on('toggle-fullscreen', () => {
    if (mainWindow) {
      mainWindow.setFullScreen(!isFullScreen);
    }
  });

  ipcMain.on('exit-app', () => {
    app.quit();
  });
}

app.whenReady().then(() => {
  config = loadConfig();
  createWindow();
  createTray();
  setupIPC();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  if (tray) {
    tray.destroy();
  }
});
