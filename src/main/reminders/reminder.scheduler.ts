import type { Activity } from '@shared/types'
import { toLocalDate, toLocalTime } from '@shared/week'
import type { Clock } from '../clock'
import type { ActivityRepository } from '../modules/activities/activity.repository'
import type { SettingsRepository } from '../modules/settings/settings.repository'

const INTERVAL_MS = 60_000

export class ReminderScheduler {
  private timer: NodeJS.Timeout | undefined

  constructor(
    private readonly activities: Pick<ActivityRepository, 'findDueReminders' | 'markReminded'>,
    private readonly settings: Pick<SettingsRepository, 'get'>,
    private readonly notify: (activity: Activity) => void,
    private readonly now: Clock
  ) {}

  start(): void {
    this.tick()
    this.timer = setInterval(() => this.tick(), INTERVAL_MS)
  }

  stop(): void {
    clearInterval(this.timer)
  }

  tick(): void {
    if (!this.settings.get().remindersEnabled) return
    const now = this.now()
    for (const activity of this.activities.findDueReminders(toLocalDate(now), toLocalTime(now))) {
      this.activities.markReminded(activity.id, now.toISOString())
      this.notify(activity)
    }
  }
}
