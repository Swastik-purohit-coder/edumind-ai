export type UserRole = "student" | "educator" | "admin";

export interface HealthResponse {
  status: "healthy" | "degraded";
  service: string;
  environment: string;
  database: "connected" | "not_configured" | "unavailable";
}

export interface UserResponse {
  id: string;
  email: string;
  full_name: string;
  role: UserRole | string;
  is_active: boolean;
  created_at: string;
}

export interface UserRegisterRequest {
  email: string;
  full_name: string;
  password: string;
  role: "student" | "educator";
}

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface StudentProfileResponse {
  id: string;
  user_id: string;
  student_code: string | null;
  school: "GP" | "MS" | null;
  grade_level: string | null;
  academic_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentProfileUpdateRequest {
  student_code?: string | null;
  school?: "GP" | "MS" | null;
  grade_level?: string | null;
  academic_notes?: string | null;
}

export interface StudentFeaturesInput {
  school: "GP" | "MS";
  sex: "F" | "M";
  age: number;
  address: "U" | "R";
  famsize: "LE3" | "GT3";
  Pstatus: "T" | "A";
  Medu: number;
  Fedu: number;
  Mjob: "teacher" | "health" | "services" | "at_home" | "other";
  Fjob: "teacher" | "health" | "services" | "at_home" | "other";
  reason: "home" | "reputation" | "course" | "other";
  guardian: "mother" | "father" | "other";
  traveltime: number;
  studytime: number;
  failures: number;
  schoolsup: "yes" | "no";
  famsup: "yes" | "no";
  paid: "yes" | "no";
  activities: "yes" | "no";
  nursery: "yes" | "no";
  higher: "yes" | "no";
  internet: "yes" | "no";
  romantic: "yes" | "no";
  famrel: number;
  freetime: number;
  goout: number;
  Dalc: number;
  Walc: number;
  health: number;
  absences: number;
  G1: number;
  G2: number;
}

export interface PredictionRecordResponse {
  id: string;
  user_id: string;
  student_profile_id: string | null;
  predicted_grade: number;
  model_name: string;
  target: string;
  message: string | null;
  created_at: string;
}
