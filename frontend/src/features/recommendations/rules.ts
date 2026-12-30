import type { PredictionRecordResponse, StudentFeaturesInput } from "@/types/api";

export interface LearningRecommendation {
  id: string;
  title: string;
  category: "Study Routine" | "Attendance" | "Exam Preparation" | "Academic Support";
  priority: "High" | "Moderate" | "Maintain";
  rationale: string;
  actionSteps: string[];
}

export interface GradeBandInfo {
  label: string;
  tone: "emerald" | "amber" | "danger";
  summary: string;
}

export function classifyPredictedGrade(predictedGrade: number): GradeBandInfo {
  if (predictedGrade >= 14) {
    return {
      label: "On Track",
      tone: "emerald",
      summary:
        "Your estimated final grade is in the upper passing range (14–20). Maintain steady revision habits and monitor upcoming assessments.",
    };
  }
  if (predictedGrade >= 10) {
    return {
      label: "Needs Consolidation",
      tone: "amber",
      summary:
        "Your estimated final grade is in the passing range (10–13.9). Targeted practice on weaker topics can help create a safer margin.",
    };
  }
  return {
    label: "At Risk",
    tone: "danger",
    summary:
      "Your estimated final grade is below the 10/20 passing threshold. Early intervention, structured study blocks, and instructor support are recommended.",
  };
}

/**
 * Generates transparent, rule-based study guidance from actual backend prediction
 * records and (when available from the current session) the 32 UCI input features.
 * Does not claim AI generation or causal relationships.
 */
export function buildRuleBasedRecommendations(
  latestPrediction: PredictionRecordResponse | null,
  inputContext?: StudentFeaturesInput | null
): LearningRecommendation[] {
  if (!latestPrediction) {
    return [];
  }

  const recommendations: LearningRecommendation[] = [];
  const grade = latestPrediction.predicted_grade;

  if (grade < 10) {
    recommendations.push({
      id: "core-recovery",
      title: "Prioritize foundational topic recovery",
      category: "Exam Preparation",
      priority: "High",
      rationale: `Estimated final grade is ${grade.toFixed(2)}/20 (below the 10/20 passing mark).`,
      actionSteps: [
        "List the 3 lowest-scoring topics from recent assessments and review core concepts first.",
        "Schedule short, daily 45-minute problem-solving sessions rather than infrequent cramming.",
        "Meet with your course instructor or academic advisor to review past test mistakes.",
      ],
    });
  } else if (grade < 14) {
    recommendations.push({
      id: "consolidation-plan",
      title: "Build a structured weekly revision schedule",
      category: "Study Routine",
      priority: "Moderate",
      rationale: `Estimated final grade is ${grade.toFixed(2)}/20, indicating a passing trajectory with room to strengthen consistency.`,
      actionSteps: [
        "Reserve two fixed weekly blocks for active recall and timed practice questions.",
        "Summarize key formulas and definitions after each week of classes.",
      ],
    });
  } else {
    recommendations.push({
      id: "maintain-momentum",
      title: "Maintain consistency through final assessments",
      category: "Study Routine",
      priority: "Maintain",
      rationale: `Estimated final grade is ${grade.toFixed(2)}/20 (on-track range).`,
      actionSteps: [
        "Continue your current weekly study cadence and complete practice papers under timed conditions.",
        "Focus revision time on edge-case or multi-step application problems.",
      ],
    });
  }

  if (inputContext) {
    if (inputContext.absences >= 8) {
      recommendations.push({
        id: "attendance-recovery",
        title: "Reduce absences and recover missed class notes",
        category: "Attendance",
        priority: "High",
        rationale: `You recorded ${inputContext.absences} school absences in the submitted profile.`,
        actionSteps: [
          "Obtain lecture notes and assignment sheets for all missed sessions.",
          "Set a weekly attendance target and review class material the same evening.",
        ],
      });
    }

    if (inputContext.studytime <= 2) {
      recommendations.push({
        id: "study-time-increase",
        title: "Increase weekly independent study blocks",
        category: "Study Routine",
        priority: grade < 12 ? "High" : "Moderate",
        rationale: "Submitted weekly study time is under 5 hours per week.",
        actionSteps: [
          "Add two 60-minute focused study blocks on weekdays with notifications silenced.",
          "Use spaced repetition for concepts covered earlier in the term.",
        ],
      });
    }

    if (inputContext.failures > 0) {
      recommendations.push({
        id: "past-failure-support",
        title: "Seek targeted academic support for recurring bottlenecks",
        category: "Academic Support",
        priority: "High",
        rationale: `Submitted profile includes ${inputContext.failures} prior class failure(s).`,
        actionSteps: [
          "Request feedback on recurring error patterns from your teacher or tutoring center.",
          "Break upcoming assignments into smaller checkpoints 1 week before deadlines.",
        ],
      });
    }

    if (inputContext.G2 < inputContext.G1) {
      recommendations.push({
        id: "term-trend-check",
        title: "Address the dip between G1 and G2",
        category: "Exam Preparation",
        priority: "Moderate",
        rationale: `Second period grade (G2: ${inputContext.G2}/20) was lower than first period grade (G1: ${inputContext.G1}/20).`,
        actionSteps: [
          "Compare topics introduced in the second grading period against the first.",
          "Rework graded G2 questions to identify conceptual gaps before final exams.",
        ],
      });
    }
  } else {
    recommendations.push({
      id: "general-exam-prep",
      title: "Review previous examination topics systematically",
      category: "Exam Preparation",
      priority: "Moderate",
      rationale:
        "Rule-based guidance based on your saved prediction record. Generate a new prediction in this session for feature-specific tips.",
      actionSteps: [
        "Revisit graded G1 and G2 assessments to spot recurring mistakes.",
        "Keep a consistent weekly study log leading up to final evaluations.",
      ],
    });
  }

  return recommendations;
}
