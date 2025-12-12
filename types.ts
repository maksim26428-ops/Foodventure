export interface Station {
  id: string;
  name: string;
  emoji: string;
  baseCost: number;
  baseRevenue: number;
  durationMs: number;
  level: number;
  unlocked: boolean;
  automated: boolean;
  progress: number; // 0 to 100
  isCooking: boolean;
  revenueMultiplier: number;
  speedMultiplier: number;
}

export interface Upgrade {
  id: string;
  name: string;
  cost: number;
  type: 'AUTO' | 'PROFIT' | 'SPEED';
  targetStationId: string;
  value?: number; // Multiplier value (e.g., 2 for x2 profit)
  purchased: boolean;
  description: string;
}

export interface Task {
  id: string;
  description: string;
  type: 'LEVEL_REACHED' | 'STATION_UNLOCKED';
  targetStationId: string;
  targetValue: number; // Level required
  rewardMultiplier: number; // e.g. 2 for x2 Global Profit
  isCompleted: boolean;
  isClaimed: boolean;
}

export type Tab = 'stations' | 'upgrades' | 'tasks';

export interface GenerationConfig {
  model: string;
  resolution: '720p' | '1080p';
  aspectRatio: '16:9' | '9:16';
}