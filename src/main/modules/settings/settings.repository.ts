import type { Settings } from '@shared/types'
import type { Database } from '../../database/connection'
import type { SettingsDao } from './settings.dao'

export interface SettingsRepository {
  get(): Settings
  save(settings: Settings): void
}

const DEFAULTS: Settings = { userName: '', remindersEnabled: true, launchAtLogin: false }

export class SqliteSettingsRepository implements SettingsRepository {
  constructor(
    private readonly dao: SettingsDao,
    private readonly db: Database
  ) {}

  get(): Settings {
    const saved = Object.fromEntries(this.dao.findAll().map((row) => [row.key, JSON.parse(row.value)]))
    return { ...DEFAULTS, ...saved }
  }

  save(settings: Settings): void {
    this.db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) this.dao.upsert({ key, value: JSON.stringify(value) })
    })
  }
}
