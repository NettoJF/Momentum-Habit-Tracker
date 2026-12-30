import { dateSchema, yearSchema } from '@shared/schemas'
import { z } from 'zod'
import { handle } from '../../ipc/handle'
import type { StatsService } from './stats.service'

export function registerStatsController(service: StatsService): void {
  handle('stats:week', z.tuple([dateSchema]), (date) => service.week(date))
  handle('stats:year', z.tuple([yearSchema]), (year) => service.year(year))
}
