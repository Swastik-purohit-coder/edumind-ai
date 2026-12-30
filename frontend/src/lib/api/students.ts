import { apiRequest } from "@/lib/api/client";
import type {
  StudentProfileResponse,
  StudentProfileUpdateRequest,
} from "@/types/api";

export async function fetchMyStudentProfile(): Promise<StudentProfileResponse> {
  return apiRequest<StudentProfileResponse>("/api/v1/students/me", {
    method: "GET",
    auth: true,
  });
}

export async function updateMyStudentProfile(
  payload: StudentProfileUpdateRequest
): Promise<StudentProfileResponse> {
  return apiRequest<StudentProfileResponse>("/api/v1/students/me", {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(payload),
  });
}
