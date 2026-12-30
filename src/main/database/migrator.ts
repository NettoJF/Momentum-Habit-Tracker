import type { Database } from './connection'
import { initial } from './migrations/001-initial'

/** A posição na lista é a versão do banco. Só acrescente ao fim; nunca edite uma já publicada. */
const migrations: readonly string[] = [initial]

export function migrate(db: Database): void {
  const current = db.get<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0
  if (current > migrations.length) {
    throw new Error('O banco de dados foi criado por uma versão mais nova do app.')
  }
  migrations.slice(current).forEach((sql, index) => {
    db.transaction(() => {
      db.exec(sql)
      db.exec(`PRAGMA user_version = ${current + index + 1}`)
    })
  })
}
