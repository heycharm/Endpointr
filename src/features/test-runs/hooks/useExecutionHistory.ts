import { useCallback, useEffect, useState } from "react";
import { testRunsService } from "../services/testRuns.service";
import type {
  TestRun,
  TestRunDetails,
  TestRunHistoryFilters,
  TestRunPagination,
  TestRunStatus,
  TestRunSourceType,
} from "../types/testRuns.types";

const INITIAL_PAGINATION: TestRunPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export function useExecutionHistory() {
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [pagination, setPagination] =
    useState<TestRunPagination>(INITIAL_PAGINATION);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState<TestRunStatus | "">("");
  const [sourceType, setSourceType] = useState<TestRunSourceType | "">("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedRun, setSelectedRun] = useState<TestRunDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const [deletingRunId, setDeletingRunId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);

    const filters: TestRunHistoryFilters = {
      page,
      limit,
      ...(status ? { status } : {}),
      ...(sourceType ? { sourceType } : {}),
    };

    try {
      const response = await testRunsService.getHistory(filters);
      setRuns(response.data);
      setPagination(response.pagination);
    } catch {
      setError("Failed to load execution history. Please try again.");
      setRuns([]);
      setPagination(INITIAL_PAGINATION);
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, sourceType]);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  const changeStatus = (value: TestRunStatus | "") => {
    setStatus(value);
    setPage(1);
  };

  const changeSourceType = (value: TestRunSourceType | "") => {
    setSourceType(value);
    setPage(1);
  };

  const changePage = (value: number) => {
    setPage(value);
  };

  const changeLimit = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const resetFilters = () => {
    setStatus("");
    setSourceType("");
    setPage(1);
  };

  const openRunDetails = async (runId: string) => {
    setDetailsLoading(true);
    setDetailsError(null);
    setSelectedRun(null);

    try {
      const response = await testRunsService.getRunById(runId);
      setSelectedRun(response.result);
    } catch {
      setDetailsError("Failed to load execution details. Please try again.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeRunDetails = () => {
    setSelectedRun(null);
    setDetailsError(null);
  };

  const deleteRun = async (runId: string) => {
    setDeletingRunId(runId);
    setDeleteError(null);

    try {
      await testRunsService.deleteRun(runId);

      if (selectedRun?.id === runId) {
        setSelectedRun(null);
      }

      await fetchHistory();
      return true;
    } catch {
      setDeleteError("Failed to delete execution. Please try again.");
      return false;
    } finally {
      setDeletingRunId(null);
    }
  };

  return {
    runs,
    pagination,
    page,
    limit,
    status,
    sourceType,
    loading,
    error,
    selectedRun,
    detailsLoading,
    detailsError,
    deletingRunId,
    deleteError,
    fetchHistory,
    changeStatus,
    changeSourceType,
    changePage,
    changeLimit,
    resetFilters,
    openRunDetails,
    closeRunDetails,
    deleteRun,
  };
}
