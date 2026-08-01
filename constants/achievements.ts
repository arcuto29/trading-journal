export interface AchievementDef {
  key: string;
  name: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    key: 'first_entry',
    name: 'First Entry',
    description: 'Complete your first journal entry',
    icon: '📝',
  },
  {
    key: 'week_warrior',
    name: 'Week Warrior',
    description: '7 day journaling streak',
    icon: '⚔️',
  },
  {
    key: 'consistent',
    name: 'Consistent',
    description: '14 day journaling streak',
    icon: '🎯',
  },
  {
    key: 'disciplined_month',
    name: 'Disciplined Month',
    description: '30 day journaling streak',
    icon: '🏆',
  },
  {
    key: 'rule_follower',
    name: 'Rule Follower',
    description: '7 days in a row with rules followed',
    icon: '✅',
  },
  {
    key: 'clean_week',
    name: 'Clean Week',
    description: 'Entire week with A or B grades',
    icon: '💎',
  },
  {
    key: 'self_aware',
    name: 'Self Aware',
    description: '10 pre-session check-ins completed',
    icon: '🧠',
  },
  {
    key: 'data_driven',
    name: 'Data Driven',
    description: 'Connected a wearable device',
    icon: '⌚',
  },
  {
    key: 'voice_of_reason',
    name: 'Voice of Reason',
    description: '5 voice notes recorded',
    icon: '🎙️',
  },
  {
    key: 'insights_unlocked',
    name: 'Insights Unlocked',
    description: 'Triggered your first AI insight',
    icon: '💡',
  },
  {
    key: 'hundred_club',
    name: '100 Club',
    description: '100 journal entries completed',
    icon: '💯',
  },
];
