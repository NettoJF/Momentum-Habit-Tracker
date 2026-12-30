import type { Settings } from '@shared/types'
import type { SettingsRepository } from './settings.repository'

export class SettingsService {
  constructor(
    private readonly settings: SettingsRepository,
    private readonly applyLaunchAtLogin: (enabled: boolean) => void
  ) {}

  get(): Settings {
    return this.settings.get()
  }

  update(input: Settings): Settings {
    const changedLaunch = input.launchAtLogin !== this.settings.get().launchAtLogin
    this.settings.save(input)
    if (changedLaunch) this.applyLaunchAtLogin(input.launchAtLogin)
    return this.settings.get()
  }
}
