/**
 * Maps internal backend model identifiers (e.g. "Random Forest") to
 * student- and parent-friendly display names without altering API contracts.
 */
export function formatPredictorName(
  modelName?: string | null,
  variant: "full" | "short" = "full"
): string {
  const fallback =
    variant === "short"
      ? "Performance Predictor"
      : "Student Performance Predictor";

  if (!modelName) return fallback;

  const normalized = modelName.trim().toLowerCase();
  if (
    normalized === "random forest" ||
    normalized === "random forest regressor" ||
    normalized === "random_forest" ||
    normalized === "rf"
  ) {
    return fallback;
  }

  return modelName;
}
