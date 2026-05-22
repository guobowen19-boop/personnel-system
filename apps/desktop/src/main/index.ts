import { app, BrowserWindow, Tray, Menu, globalShortcut, nativeImage } from 'electron';
import { join } from 'path';
import { handleIpc } from './ipc-handlers';

const isDev = !app.isPackaged;
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    title: '人员管理系统',
    icon: join(__dirname, '../../assets/icon.png'),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../../web/dist/index.html'));
  }

  mainWindow.on('close', (event) => {
    if (tray) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
}

function createTray() {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示窗口', click: () => mainWindow?.show() },
    {
      label: '快速打卡',
      click: () => {
        mainWindow?.show();
        mainWindow?.webContents.send('navigate', '/attendance');
      },
    },
    { type: 'separator' },
    { label: '退出', click: () => { tray?.destroy(); app.quit(); } },
  ]);
  tray.setToolTip('人员管理系统');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => mainWindow?.show());
}

app.whenReady().then(() => {
  handleIpc(mainWindow!);
  createWindow();
  createTray();

  globalShortcut.register('Ctrl+Shift+K', () => {
    mainWindow?.show();
    mainWindow?.webContents.send('navigate', '/attendance');
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
