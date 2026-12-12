export type PlantStatus = "sehat" | "perhatian" | "darurat";
export type ProgressStatus = "membaik" | "sama" | "memburuk" | "pertama";
export type AppLanguage = "id" | "en" | "jv";
export type WeatherIconKey =
  | "sun"
  | "cloud-sun"
  | "cloud"
  | "cloud-fog"
  | "cloud-rain"
  | "cloud-drizzle"
  | "cloud-lightning";

export interface PlantDiagnosis {
  isPlant: boolean;
  plantName: string;
  latinName: string;
  status: PlantStatus;
  problem: string;
  explanation: string;
  todaySteps: string[];
  materials: string[];
  contagious: boolean;
  recheckDays: number;
  prevention: string[];
  photoTip: string;
  confidence: number;
  progress: ProgressStatus;
  progressNote: string;
}

export interface PreviousCheckContext {
  plantName: string;
  problem: string;
  status: PlantStatus;
  date: number;
  thumbnail?: string;
}

export interface HistoryItem {
  id: string;
  createdAt: number;
  thumbnail: string;
  complaint?: string;
  diagnosis: PlantDiagnosis;
  checkedSteps?: boolean[];
  gardenPlantId?: string;
  previousCheck?: PreviousCheckContext;
}

export interface ChatMessage {
  role: "user" | "doctor";
  text: string;
}

export type GardenLocation = "Dalam ruangan" | "Teras" | "Halaman" | "Balkon";

export interface CarePlan {
  wateringEveryDays: number;
  fertilizeEveryDays: number;
  sunlight: string;
  tips: string[];
}

export interface GardenCheckRecord {
  id: string;
  date: number;
  thumbnail: string;
  status: PlantStatus;
  problem: string;
  explanation: string;
  recheckDays: number;
  diagnosis: PlantDiagnosis;
}

export interface GardenNote {
  id: string;
  date: number;
  text: string;
}

export interface GardenPlant {
  id: string;
  nickname: string;
  plantName: string;
  latinName: string;
  thumbnail: string;
  location: GardenLocation;
  addedAt: number;
  checks: GardenCheckRecord[];
  notes: GardenNote[];
  carePlan: CarePlan;
  lastWateredAt: number;
  lastFertilizedAt: number;
}

export type SpeechSpeedOption = "slow" | "normal";

export interface AppSettings {
  language: AppLanguage;
  speechSpeed: SpeechSpeedOption;
  reminderTime: string; // "HH:mm", default "07:00"
}

export type AchievementId =
  | "first_scan"
  | "three_plants"
  | "water_seven"
  | "streak_seven"
  | "plant_healer";

export interface UserProgress {
  totalScans: number;
  wateringCount: number;
  hasImprovedPlant: boolean;
  activityDates: string[]; // "YYYY-MM-DD"
  completedRechecksByDay: Record<string, string[]>; // dateStr -> gardenPlantId[]
  unlockedAchievements: AchievementId[];
}

export interface DailyTask {
  id: string;
  plantId: string;
  plantNickname: string;
  type: "water" | "fertilize" | "recheck";
  label: string;
  icon: string;
  overdueDays: number;
  completedToday: boolean;
  skipHint?: string;
}

export type AppTab = "beranda" | "kebunku" | "pelajari" | "lainnya";

export type AppViewMode =
  | { type: "tab"; tab: AppTab }
  | { type: "plant_detail"; plantId: string }
  | { type: "learn_detail"; problemId: string }
  | { type: "scan_guide"; targetPlantId?: string }
  | { type: "scan_review"; targetPlantId?: string }
  | { type: "analyzing"; targetPlantId?: string }
  | { type: "result" }
  | { type: "error"; targetPlantId?: string };

export type ErrorKind = "QUOTA" | "TIMEOUT" | "SERVER_ERROR" | "offline" | "file_too_large";

export interface AppErrorState {
  kind: ErrorKind;
  message: string;
}

export interface WeatherData {
  locationName: string;
  latitude: number;
  longitude: number;
  temperature: number;
  rainChance: number;
  humidity: number;
  uvIndex: number;
  weatherCode: number;
  fetchedAt: number;
}

export interface WeatherAdvice {
  id: string;
  text: string;
  tone: "rain" | "humidity" | "heat" | "good";
}

export interface LearnProblemDetail {
  signs: string[];
  causes: string[];
  solutions: string[];
  prevention: string[];
}

export type PlantDifficulty = "Mudah" | "Sedang" | "Sulit";

export interface PlantRecommendation {
  name: string;
  latinName: string;
  reason: string;
  difficulty: PlantDifficulty;
  careSummary: string;
}

export interface WishlistPlant extends PlantRecommendation {
  id: string;
  savedAt: number;
}
