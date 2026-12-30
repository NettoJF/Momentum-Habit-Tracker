import type { Activity } from '@shared/types'
import type { Clock } from './clock'
import type { Database } from './database/connection'
import { ActivityDao } from './modules/activities/activity.dao'
import { SqliteActivityRepository } from './modules/activities/activity.repository'
import { ActivityService } from './modules/activities/activity.service'
import { GoalDao } from './modules/goals/goal.dao'
import { SqliteGoalRepository } from './modules/goals/goal.repository'
import { GoalService } from './modules/goals/goal.service'
import { SettingsDao } from './modules/settings/settings.dao'
import { SqliteSettingsRepository } from './modules/settings/settings.repository'
import { SettingsService } from './modules/settings/settings.service'
import { StatsService } from './modules/stats/stats.service'
import { ReminderScheduler } from './reminders/reminder.scheduler'

export interface Platform {
  notify(activity: Activity): void
  applyLaunchAtLogin(enabled: boolean): void
  now: Clock
}

/** Único lugar que escolhe implementações concretas e monta as dependências. */
export function createContainer(db: Database, platform: Platform) {
  const goals = new SqliteGoalRepository(new GoalDao(db), db)
  const activities = new SqliteActivityRepository(new ActivityDao(db))
  const settings = new SqliteSettingsRepository(new SettingsDao(db), db)

  return {
    goalService: new GoalService(goals, activities, platform.now),
    activityService: new ActivityService(activities, goals, platform.now),
    statsService: new StatsService(goals, activities, platform.now),
    settingsService: new SettingsService(settings, platform.applyLaunchAtLogin),
    reminderScheduler: new ReminderScheduler(activities, settings, platform.notify, platform.now)
  }
}
