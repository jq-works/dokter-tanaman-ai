export type PlantStatus = "sehat" | "perhatian" | "darurat";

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
}

export interface HistoryItem {
  id: string;
  createdAt: number;
  thumbnail: string;
  complaint?: string;
  diagnosis: PlantDiagnosis;
  checkedSteps?: boolean[];
}

export interface ChatMessage {
  role: "user" | "doctor";
  text: string;
}

export type AppScreen = "home" | "analyzing" | "result" | "error";

export type ErrorKind = "rate_limit" | "offline" | "generic";

export interface AppErrorState {
  kind: ErrorKind;
  message: string;
}
