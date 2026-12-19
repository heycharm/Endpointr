import { apiClient } from "../../../services/api";

const AI_ANALYSIS_BASE_URL = "/api/test-execution/ai";

export type ConfidenceLevel = "low" | "medium" | "high";

export type FailureCategory =
  | "Authentication"
  | "Authorization"
  | "Validation"
  | "Server Error"
  | "Client Error"
  | "Network Error"
  | "Timeout"
  | "Database Error"
  | "Unexpected Response"
  | "Unknown";

export interface FailureRootCause {
  cause: string;
  confidence: ConfidenceLevel;
  evidence: string;
}

export interface FailureAnalysisResult {
  summary: string;
  failureCategory: FailureCategory;
  explanation: string;
  rootCauses: FailureRootCause[];
  recommendedFixes: string[];
  debuggingSteps: string[];
  confidence: ConfidenceLevel;
  supportingEvidence: string[];
}

export interface AIAnalysisResponse {
  success: boolean;
  message: string;
  result: FailureAnalysisResult & {
    executionId?: string;
  };
}

export interface SavedAIAnalysisResponse {
  success: boolean;
  message: string;
  result: FailureAnalysisResult;
  createdAt: string;
  updatedAt: string;
}

export const aiAnalysisService = {
  async analyzeExecution(runId: string): Promise<AIAnalysisResponse> {
    const response = await apiClient.post<AIAnalysisResponse>(
      `${AI_ANALYSIS_BASE_URL}/analyze/${runId}`,
    );

    return response.data;
  },

  async analyzeTestResult(
    runId: string,
    resultId: string,
  ): Promise<AIAnalysisResponse> {
    const response = await apiClient.post<AIAnalysisResponse>(
      `${AI_ANALYSIS_BASE_URL}/analyze/${runId}/results/${resultId}`,
    );

    return response.data;
  },

  async getExecutionAnalysis(runId: string): Promise<SavedAIAnalysisResponse> {
    const response = await apiClient.get<SavedAIAnalysisResponse>(
      `${AI_ANALYSIS_BASE_URL}/analysis/${runId}`,
    );

    return response.data;
  },

  async getTestResultAnalysis(
    runId: string,
    resultId: string,
  ): Promise<SavedAIAnalysisResponse> {
    const response = await apiClient.get<SavedAIAnalysisResponse>(
      `${AI_ANALYSIS_BASE_URL}/analysis/${runId}/results/${resultId}`,
    );

    return response.data;
  },
};
