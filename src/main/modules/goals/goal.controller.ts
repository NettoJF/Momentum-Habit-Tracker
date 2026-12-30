import { goalCreateSchema, goalUpdateSchema, idSchema, yearSchema } from '@shared/schemas'
import { z } from 'zod'
import { handle } from '../../ipc/handle'
import type { GoalService } from './goal.service'

export function registerGoalController(service: GoalService): void {
  handle('goals:list', z.tuple([yearSchema]), (year) => service.list(year))
  handle('goals:get', z.tuple([idSchema]), (id) => service.get(id))
  handle('goals:create', z.tuple([goalCreateSchema]), (input) => service.create(input))
  handle('goals:update', z.tuple([idSchema, goalUpdateSchema]), (id, input) => service.update(id, input))
  handle('goals:setArchived', z.tuple([idSchema, z.boolean()]), (id, archived) => service.setArchived(id, archived))
  handle('goals:remove', z.tuple([idSchema]), (id) => service.remove(id))
}
