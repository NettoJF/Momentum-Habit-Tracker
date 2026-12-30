import { settingsSchema } from '@shared/schemas'
import { z } from 'zod'
import { handle } from '../../ipc/handle'
import type { SettingsService } from './settings.service'

export function registerSettingsController(service: SettingsService): void {
  handle('settings:get', z.tuple([]), () => service.get())
  handle('settings:update', z.tuple([settingsSchema]), (input) => service.update(input))
}
