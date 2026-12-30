import { activityCreateSchema, activityUpdateSchema, dateSchema, idSchema, noteSchema, yearSchema } from '@shared/schemas'
import { z } from 'zod'
import { handle } from '../../ipc/handle'
import type { ActivityService } from './activity.service'

export function registerActivityController(service: ActivityService): void {
  handle('activities:listByWeek', z.tuple([dateSchema]), (date) => service.listByWeek(date))
  handle('activities:listByGoal', z.tuple([idSchema]), (goalId) => service.listByGoal(goalId))
  handle('activities:listCompleted', z.tuple([yearSchema]), (year) => service.listCompleted(year))
  handle('activities:create', z.tuple([activityCreateSchema]), (input) => service.create(input))
  handle('activities:update', z.tuple([idSchema, activityUpdateSchema]), (id, input) => service.update(id, input))
  handle('activities:setCompleted', z.tuple([idSchema, z.boolean()]), (id, done) => service.setCompleted(id, done))
  handle('activities:setNote', z.tuple([idSchema, noteSchema]), (id, note) => service.setNote(id, note))
  handle('activities:completeToday', z.tuple([idSchema]), (goalId) => service.completeToday(goalId))
  handle('activities:remove', z.tuple([idSchema]), (id) => service.remove(id))
}
