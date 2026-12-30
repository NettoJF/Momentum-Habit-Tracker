import { Menu, Tray, app, nativeImage } from 'electron'
import icon from '../../resources/icon.png?asset'

export function createTray(onOpen: () => void): Tray {
  const tray = new Tray(nativeImage.createFromPath(icon).resize({ width: 16, height: 16 }))
  tray.setToolTip(app.getName())
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Abrir', click: onOpen },
      { type: 'separator' },
      { label: 'Sair', click: () => app.quit() }
    ])
  )
  tray.on('click', onOpen)
  return tray
}
