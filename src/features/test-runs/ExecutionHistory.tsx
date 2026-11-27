import { useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";
import { Activity, History, Clock3 } from "lucide-react";
import { useExecutionHistory } from "./hooks/useExecutionHistory";
import ExecutionHistoryFilters from "./components/ExecutionHistoryFilters";
import ExecutionHistoryTable from "./components/ExecutionHistoryTable";
import ExecutionDetailsDrawer from "./components/ExecutionDetailsDrawer";
import DeleteRunDialog from "./components/DeleteRunDialog";
import type { TestRun } from "./types/testRuns.types";
import ExecutionHistoryPagination from "./components/ExecutionHistoryPagination";

const cardSx = {
  height: "100%",
  background: "#111114",
  border: "1px solid #27272A",
  borderRadius: 3,
  boxShadow: "none",
};

const cardContentSx = {
  p: 3,
  "&:last-child": { pb: 3 },
};

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: typeof Activity;
  accent: string;
}) {
  return (
    <Card sx={cardSx}>
      <CardContent sx={cardContentSx}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography color="text.secondary" sx={{ fontSize: 13 }}>
            {title}
          </Typography>

          <Box
            sx={{
              width: 38,
              height: 38,
              flexShrink: 0,
              borderRadius: 2,
              display: "grid",
              placeItems: "center",
              color: accent,
              bgcolor: `${accent}18`,
            }}
          >
            <Icon size={19} />
          </Box>
        </Box>

        <Typography
          variant="h4"
          sx={{ fontWeight: 700, mt: 2.5, letterSpacing: "-1px" }}
        >
          {value}
        </Typography>

        <Typography color="text.secondary" sx={{ fontSize: 12, mt: 1 }}>
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function ExecutionHistory() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteDialogRun, setDeleteDialogRun] = useState<TestRun | null>(null);

  const {
    runs,
    pagination,
    loading,
    error,
    status,
    sourceType,
    changeStatus,
    changeSourceType,
    resetFilters,
    changePage,
    changeLimit,
    selectedRun,
    detailsLoading,
    detailsError,
    openRunDetails,
    closeRunDetails,
    deletingRunId,
    deleteError,
    deleteRun,
  } = useExecutionHistory();

  const handleViewRun = (runId: string) => {
    setDrawerOpen(true);
    openRunDetails(runId);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    closeRunDetails();
  };

  const handleOpenDeleteDialog = (runId: string) => {
    const run = runs.find((item) => item.id === runId);

    if (run) {
      setDeleteDialogRun(run);
    }
  };

  const handleCloseDeleteDialog = () => {
    if (deletingRunId) return;
    setDeleteDialogRun(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialogRun) return;

    const success = await deleteRun(deleteDialogRun.id);

    if (success) {
      setDeleteDialogRun(null);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1700,
        mx: "auto",
        px: { xs: 2, sm: 3, lg: 4, xl: 5 },
        py: { xs: 3, md: 4 },
        boxSizing: "border-box",
        minWidth: 0,
        color: "#FAFAFA",
      }}
    >
      {/* Page Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Execution History
          </Typography>

          <Typography color="text.secondary" sx={{ fontSize: 13, mt: 0.75 }}>
            Review, analyze, and manage your previous API test executions.
          </Typography>
        </Box>
      </Box>

      {/* Overview Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(3, minmax(0, 1fr))",
          },
          gap: 3,
          mb: 3,
          minWidth: 0,
        }}
      >
        <MetricCard
          title="Total Executions"
          value={loading ? "—" : String(pagination.total)}
          subtitle="All saved test executions"
          icon={History}
          accent="#A78BFA"
        />

        <MetricCard
          title="Loaded Executions"
          value={loading ? "—" : String(runs.length)}
          subtitle="Executions on current page"
          icon={Activity}
          accent="#22D3EE"
        />

        <MetricCard
          title="Current Page"
          value={
            loading ? "—" : `${pagination.page} / ${pagination.totalPages || 0}`
          }
          subtitle="History pagination"
          icon={Clock3}
          accent="#FBBF24"
        />
      </Box>

      {/* Execution History Content */}
      <Card sx={cardSx}>
        <CardContent sx={cardContentSx}>
          <Box sx={{ mb: 3 }}>
            <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
              Test Executions
            </Typography>

            <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.75 }}>
              Browse your execution records and inspect individual test results.
            </Typography>
          </Box>

          {/* Filters */}
          <ExecutionHistoryFilters
            status={status}
            sourceType={sourceType}
            onStatusChange={changeStatus}
            onSourceTypeChange={changeSourceType}
            onReset={resetFilters}
          />

          {/* Error */}
          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 2,
                bgcolor: "#2A171B",
                color: "#FCA5A5",
                border: "1px solid #7F1D1D",
                "& .MuiAlert-icon": { color: "#F87171" },
              }}
            >
              {error}
            </Alert>
          )}

          {/* Loading */}
          {loading ? (
            <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
              <CircularProgress size={28} sx={{ color: "#A78BFA" }} />
            </Box>
          ) : error ? null : runs.length === 0 ? (
            /* Empty State */
            <Box sx={{ textAlign: "center", py: 8 }}>
              <History size={38} color="#71717A" style={{ marginBottom: 16 }} />

              <Typography sx={{ fontWeight: 600, mb: 1 }}>
                No execution history yet
              </Typography>

              <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                Run an API test and its execution record will appear here.
              </Typography>
            </Box>
          ) : (
            /* Execution Table */
            <ExecutionHistoryTable
              runs={runs}
              loading={loading}
              onView={handleViewRun}
              onDelete={handleOpenDeleteDialog}
            />
          )}
          <ExecutionHistoryPagination
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={changePage}
            onLimitChange={changeLimit}
          />
        </CardContent>
      </Card>

      {/* Execution Details Drawer */}
      <ExecutionDetailsDrawer
        open={drawerOpen}
        run={selectedRun}
        loading={detailsLoading}
        error={detailsError}
        onClose={handleCloseDrawer}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteRunDialog
        open={Boolean(deleteDialogRun)}
        run={deleteDialogRun}
        loading={Boolean(deletingRunId)}
        error={deleteError}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
}
