export interface Activity {
  activityType: string;
  date: Date;
  favorite: boolean;
  title: string;
  distance: number; // km
  calories: number;
  time: string; // HH:MM:SS format
  avgHR: number;
  maxHR: number;
  aerobicTE: number;
  avgRunCadence: number;
  maxRunCadence: number;
  avgPace: string; // MM:SS format
  bestPace: string;
  totalAscent: number;
  totalDescent: number;
  avgStrideLength: number;
  avgVerticalRatio: number;
  avgVerticalOscillation: number;
  avgGroundContactTime: number;
  avgGAP: string;
  normalizedPower: number;
  trainingStressScore: number;
  avgPower: number;
  maxPower: number;
  steps: number;
  bodyBatteryDrain: number | null;
  decompression: string;
  bestLapTime: string;
  numberOfLaps: number;
  movingTime: string;
  elapsedTime: string;
  minElevation: number;
  maxElevation: number;
}
