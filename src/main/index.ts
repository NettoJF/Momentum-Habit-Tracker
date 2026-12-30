import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { OPEN_PLANNING } from '@shared/api'
import type { Activity } from '@shared/types'
import { BrowserWindow, Menu, Notification, app, dialog, type Tray } from 'electron'
import icon from '../../resources/icon.png?asset'
import { createContainer } from './container'
import { Database } from './database/connection'
import { migrate } from './database/migrator'
import { registerActivityController } from './modules/activities/activity.controller'
import { registerGoalController } from './modules/goals/goal.controller'
import { registerSettingsController } from './modules/settings/settings.controller'
import { registerStatsController } from './modules/stats/stats.controller'
import { createTray } from './tray'
import { createWindow } from './window'

const HIDDEN_FLAG = '--hidden'

// Pasta fixa: renomear o app não perde os dados. Desenvolvimento usa outra, para não misturar.
const devDataDir = process.env['APP_METAS_DATA_DIR'] ?? join(app.getPath('appData'), 'app-metas-dev')
const dataDir = app.isPackaged ? join(app.getPath('appData'), 'app-metas') : devDataDir
mkdirSync(dataDir, { recursive: true })
app.setPath('userData', dataDir)
app.setAppUserModelId(app.isPackaged ? 'com.appmetas.desktop' : process.execPath)

let window: BrowserWindow | undefined
let tray: Tray | undefined
let quitting = false
// Mantém as notificações vivas: sem referência, o clique pode se perder.
const notifications = new Set<Notification>()

function showWindow(): void {
  if (!window) return
  if (window.isMinimized()) window.restore()
  window.show()
  window.focus()
}

function notify(activity: Activity): void {
  const notification = new Notification({
    title: activity.goalTitle,
    body: `Hora da sua atividade (${activity.durationMinutes} min).`,
    icon
  })
  notifications.add(notification)
  notification.on('click', () => {
    showWindow()
    window?.webContents.send(OPEN_PLANNING, activity.scheduledDate)
    notifications.delete(notification)
  })
  notification.on('failed', (_event, error) => console.error('[lembrete]', error))
  notification.show()
}

function applyLaunchAtLogin(enabled: boolean): void {
  // Em desenvolvimento registraria o Electron genérico no início do Windows.
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: enabled, args: [HIDDEN_FLAG] })
}

function start(): void {
  // O menu padrão do Electron é em inglês e expõe ferramentas de desenvolvimento.
  if (app.isPackaged) Menu.setApplicationMenu(null)
  const db = new Database(join(dataDir, 'app-metas.db'))
  migrate(db)
  const container = createContainer(db, { notify, applyLaunchAtLogin, now: () => new Date() })

  registerGoalController(container.goalService)
  registerActivityController(container.activityService)
  registerStatsController(container.statsService)
  registerSettingsController(container.settingsService)

  window = createWindow()
  if (!process.argv.includes(HIDDEN_FLAG)) window.once('ready-to-show', showWindow)
  window.on('close', (event) => {
    if (quitting) return
    event.preventDefault()
    window?.hide()
  })
  tray = createTray(showWindow)
  container.reminderScheduler.start()

  app.on('will-quit', () => {
    container.reminderScheduler.stop()
    tray?.destroy()
    db.close()
  })
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', showWindow)
  app.on('before-quit', () => {
    quitting = true
  })
  void app.whenReady().then(() => {
    try {
      start()
    } catch (error) {
      console.error(error)
      dialog.showErrorBox('Não foi possível abrir o app', error instanceof Error ? error.message : String(error))
      app.exit(1)
    }
  })
}
