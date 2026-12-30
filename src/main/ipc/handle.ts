import type { IpcResult } from '@shared/api'
import { ipcMain } from 'electron'
import { z } from 'zod'
import { AppError } from '../errors'

/** Registra um endpoint: valida os argumentos e devolve erros em formato previsível. */
export function handle<Args extends z.ZodTuple, Result>(
  channel: string,
  args: Args,
  action: (...input: z.output<Args>) => Result
): void {
  ipcMain.handle(channel, (_event, ...input: unknown[]): IpcResult<Result> => {
    try {
      return { ok: true, data: action(...args.parse(input)) }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { ok: false, message: error.issues[0]?.message ?? 'Dados inválidos.' }
      }
      if (error instanceof AppError) return { ok: false, message: error.message }
      console.error(`[${channel}]`, error)
      return { ok: false, message: 'Algo deu errado. Tente novamente.' }
    }
  })
}
