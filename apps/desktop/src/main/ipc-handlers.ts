import { ipcMain, dialog, BrowserWindow } from 'electron';
import { join } from 'path';
import * as fs from 'fs';

export function handleIpc(mainWindow: BrowserWindow) {
  ipcMain.handle('save-file', async (_event, { fileName, data }: { fileName: string; data: Buffer }) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: fileName,
      filters: [{ name: 'All Files', extensions: ['*'] }],
    });
    if (!result.canceled && result.filePath) {
      fs.writeFileSync(result.filePath, data);
      return { success: true, path: result.filePath };
    }
    return { success: false };
  });

  ipcMain.handle('print-page', async () => {
    mainWindow.webContents.print({ printBackground: true });
  });

  ipcMain.handle('get-app-version', () => {
    return require('../../package.json').version;
  });
}
