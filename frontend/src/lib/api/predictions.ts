import { apiRequest } from "@/lib/api/client";
import type {
  PredictionRecordResponse,
  StudentFeaturesInput,
} from "@/types/api";

const LAST_INPUT_CONTEXT_KEY = "edumind_last_prediction_context";

export interface PredictionContextSnapshot {
  predictionId: string;
  features: StudentFeaturesInput;
}

export async function submitPrediction(
  features: StudentFeaturesInput
): Promise<PredictionRecordResponse> {
  const record = await apiRequest<PredictionRecordResponse>(
    "/api/v1/predictions",
    {
      method: "POST",
      auth: true,
      timeoutMs: 30000,
      body: JSON.stringify(features),
    }
  );

  if (typeof window !== "undefined") {
    const snapshot: PredictionContextSnapshot = {
      predictionId: record.id,
      features,
    };
    window.sessionStorage.setItem(
      LAST_INPUT_CONTEXT_KEY,
      JSON.stringify(snapshot)
    );
  }

  return record;
}

export async function fetchPredictionHistory(): Promise<
  PredictionRecordResponse[]
> {
  return apiRequest<PredictionRecordResponse[]>("/api/v1/predictions", {
    method: "GET",
    auth: true,
  });
}

export function getLastPredictionContext(
  predictionId?: string
): PredictionContextSnapshot | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(LAST_INPUT_CONTEXT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PredictionContextSnapshot;
    if (predictionId && parsed.predictionId !== predictionId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
