import type { Database } from '../../database/connection'

export interface SettingRow {
  key: string
  value: string
}

export class SettingsDao {
  constructor(private readonly db: Database) {}

  findAll(): SettingRow[] {
    return this.db.all('SELECT key, value FROM settings')
  }

  upsert(row: SettingRow): void {
    this.db.run(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      row.key, row.value
    )
  }
}
