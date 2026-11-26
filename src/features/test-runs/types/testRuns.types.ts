export type TestRunStatus = "pending" | "running" | "completed" | "failed";

export type TestRunSourceType = "single" | "batch" | "openapi" | "suite";

export type TestResultStatus = "passed" | "failed" | "error";

export interface TestRun {
  id: string;
  suite_id: string | null;
  user_id: string;
  source_type: TestRunSourceType;
  server_url: string | null;
  operation_id: string | null;
  operation_method: string | null;
  operation_path: string | null;
  status: TestRunStatus;
  total_tests: number;
  passed_tests: number;
  failed_tests: number;
  errors: number;
  pass_rate: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface TestRunResult {
  id: string;
  run_id: string;
  test_case_name: string;
  category: string | null;
  description: string | null;
  status: TestResultStatus;
  expected_status_codes: number[];
  actual_status_code: number | null;
  test_case: Record<string, unknown> | null;
  response_headers: Record<string, unknown> | null;
  response_body: unknown;
  duration_ms: number | null;
  error: string | null;
  created_at: string;
}

export interface TestRunDetails extends TestRun {
  results: TestRunResult[];
}

export interface TestRunPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TestRunHistoryResponse {
  success: boolean;
  message: string;
  data: TestRun[];
  pagination: TestRunPagination;
}

export interface TestRunDetailsResponse {
  success: boolean;
  message: string;
  result: TestRunDetails;
}

export interface DeleteTestRunResponse {
  success: boolean;
  message: string;
}

export interface TestRunHistoryFilters {
  page?: number;
  limit?: number;
  status?: TestRunStatus;
  sourceType?: TestRunSourceType;
}
