import { OPEN_PLANNING, type Api, type IpcResult } from '@shared/api'
import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'

async function invoke<T>(channel: string, ...args: unknown[]): Promise<T> {
  const result = (await ipcRenderer.invoke(channel, ...args)) as IpcResult<T>
  if (!result.ok) throw new Error(result.message)
  return result.data
}

const api: Api = {
  goals: {
    list: (year) => invoke('goals:list', year),
    get: (id) => invoke('goals:get', id),
    create: (input) => invoke('goals:create', input),
    update: (id, input) => invoke('goals:update', id, input),
    setArchived: (id, archived) => invoke('goals:setArchived', id, archived),
    remove: (id) => invoke('goals:remove', id)
  },
  activities: {
    listByWeek: (date) => invoke('activities:listByWeek', date),
    listByGoal: (goalId) => invoke('activities:listByGoal', goalId),
    listCompleted: (year) => invoke('activities:listCompleted', year),
    create: (input) => invoke('activities:create', input),
    update: (id, input) => invoke('activities:update', id, input),
    setCompleted: (id, completed) => invoke('activities:setCompleted', id, completed),
    setNote: (id, note) => invoke('activities:setNote', id, note),
    completeToday: (goalId) => invoke('activities:completeToday', goalId),
    remove: (id) => invoke('activities:remove', id)
  },
  stats: {
    week: (date) => invoke('stats:week', date),
    year: (year) => invoke('stats:year', year)
  },
  settings: {
    get: () => invoke('settings:get'),
    update: (input) => invoke('settings:update', input)
  },
  onOpenPlanning: (listener) => {
    const handler = (_event: IpcRendererEvent, date: string): void => listener(date)
    ipcRenderer.on(OPEN_PLANNING, handler)
    return () => ipcRenderer.removeListener(OPEN_PLANNING, handler)
  }
}

contextBridge.exposeInMainWorld('api', api)
