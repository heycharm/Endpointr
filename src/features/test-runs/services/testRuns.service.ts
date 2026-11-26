import { apiClient } from "../../../services/api";
import type {
  TestRunHistoryFilters,
  TestRunHistoryResponse,
  TestRunDetailsResponse,
  DeleteTestRunResponse,
} from "../types/testRuns.types";

const HISTORY_BASE_URL = "/api/test-execution/history";

export const testRunsService = {
  async getHistory(
    filters: TestRunHistoryFilters = {},
  ): Promise<TestRunHistoryResponse> {
    const response = await apiClient.get<TestRunHistoryResponse>(
      HISTORY_BASE_URL,
      {
        params: filters,
      },
    );

    return response.data;
  },

  async getRunById(runId: string): Promise<TestRunDetailsResponse> {
    const response = await apiClient.get<TestRunDetailsResponse>(
      `${HISTORY_BASE_URL}/${runId}`,
    );

    return response.data;
  },

  async deleteRun(runId: string): Promise<DeleteTestRunResponse> {
    const response = await apiClient.delete<DeleteTestRunResponse>(
      `${HISTORY_BASE_URL}/${runId}`,
    );

    return response.data;
  },
};
