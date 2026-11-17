import { useEffect, useMemo, useState } from "react";
import type { ElementType } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
  Button,
  Divider,
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  CircleX,
  Clock3,
  Play,
  Plus,
  Zap,
} from "lucide-react";
import { apiClient } from "../../services/api";

interface OverviewData {
  total_runs: number;
  total_tests: number;
  passed_tests: number;
  failed_tests: number;
  errors: number;
  pass_rate: number;
}
interface TrendItem {
  execution_date: string;
  total_runs: number;
  total_tests: number;
  passed_tests: number;
  failed_tests: number;
  errors: number;
}
interface FailureItem {
  category: string;
  failed: number;
  errors: number;
  total_failures: number;
}
interface ExecutionRun {
  id: string;
  source_type?: string;
  operation_id?: string | null;
  operation_method?: string | null;
  operation_path?: string | null;
  server_url?: string | null;
  status: string;
  passed_tests: number;
  failed_tests: number;
  errors?: number;
  created_at: string;
  started_at?: string | null;
}
interface ChartTrend {
  day: string;
  passed: number;
  failed: number;
}
interface ChartFailure {
  name: string;
  value: number;
}
interface RecentRun {
  id: string;
  name: string;
  endpoint: string;
  time: string;
  passed: number;
  failed: number;
  status: "Passed" | "Failed" | "Running" | "Pending";
}

const failureColors = ["#F87171", "#FBBF24", "#A78BFA", "#22D3EE"];
const cardSx = {
  height: "100%",
  minWidth: 0,
  background: "#111114",
  border: "1px solid #27272A",
  borderRadius: 3,
  boxShadow: "none",
};
const cardContentSx = { p: 3, "&:last-child": { pb: 3 } };

function unwrapResponse(response: unknown): unknown {
  let value: any = response;
  for (let index = 0; index < 3; index += 1) {
    if (value && typeof value === "object" && "data" in value)
      value = value.data;
    else if (value && typeof value === "object" && "result" in value)
      value = value.result;
    else break;
  }
  return value;
}

function extractArray<T>(value: unknown, keys: string[] = []): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of keys) {
      if (Array.isArray(record[key])) return record[key] as T[];
    }
    if (Array.isArray(record.data)) return record.data as T[];
  }
  return [];
}

function formatRelativeTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return date.toLocaleDateString();
}

function mapRecentRun(run: ExecutionRun): RecentRun {
  const methodAndPath = [run.operation_method, run.operation_path]
    .filter(Boolean)
    .join(" ");
  const endpoint = methodAndPath || run.server_url || "API execution";
  const status = (run.status || "").toLowerCase();
  let displayStatus: RecentRun["status"] = "Passed";
  if (status === "running") displayStatus = "Running";
  else if (status === "pending") displayStatus = "Pending";
  else if (
    status === "failed" ||
    run.failed_tests > 0 ||
    (run.errors ?? 0) > 0
  ) {
    displayStatus = "Failed";
  }
  return {
    id: run.id,
    name:
      run.operation_id ||
      methodAndPath ||
      (run.source_type === "openapi" ? "OpenAPI test run" : "Test execution"),
    endpoint,
    time: formatRelativeTime(run.created_at || run.started_at || ""),
    passed: Number(run.passed_tests || 0),
    failed: Number(run.failed_tests || 0) + Number(run.errors || 0),
    status: displayStatus,
  };
}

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
  icon: ElementType;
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
          <Typography
            color="text.secondary"
            sx={{ fontSize: 13, fontWeight: 500 }}
          >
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

export default function Dashboard() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [executionTrend, setExecutionTrend] = useState<ChartTrend[]>([]);
  const [failureData, setFailureData] = useState<ChartFailure[]>([]);
  const [recentRuns, setRecentRuns] = useState<RecentRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setApiError("");
        const [overviewRes, trendsRes, failuresRes, historyRes] =
          await Promise.all([
            apiClient.get("/api/test-execution/analytics/overview"),
            apiClient.get("/api/test-execution/analytics/trends?days=7"),
            apiClient.get("/api/test-execution/analytics/failure-distribution"),
            apiClient.get("/api/test-execution/history?limit=5"),
          ]);

        const overviewData = unwrapResponse(overviewRes.data) as OverviewData;
        const trends = extractArray<TrendItem>(unwrapResponse(trendsRes.data), [
          "trends",
          "items",
          "results",
        ]);
        const failures = extractArray<FailureItem>(
          unwrapResponse(failuresRes.data),
          ["failures", "distribution", "items", "results"],
        );
        const history = extractArray<ExecutionRun>(
          unwrapResponse(historyRes.data),
          ["runs", "items", "history", "results"],
        );

        if (!active) return;
        setOverview(overviewData);
        setExecutionTrend(
          trends.map((item) => ({
            day: new Date(item.execution_date).toLocaleDateString("en-US", {
              weekday: "short",
            }),
            passed: Number(item.passed_tests || 0),
            failed: Number(item.failed_tests || 0) + Number(item.errors || 0),
          })),
        );
        setFailureData(
          failures.map((item) => ({
            name: item.category || "Uncategorized",
            value: Number(item.total_failures || 0),
          })),
        );
        setRecentRuns(history.map(mapRecentRun));
      } catch (error) {
        console.error("Dashboard API error:", error);
        if (active) {
          setApiError(
            "Unable to load dashboard data. Check that the API is running and the dashboard endpoints are available.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchDashboardData();
    return () => {
      active = false;
    };
  }, []);

  const totalFailures = useMemo(
    () => failureData.reduce((total, item) => total + item.value, 0),
    [failureData],
  );
  const failedTestCount =
    Number(overview?.failed_tests || 0) + Number(overview?.errors || 0);
  const statusColor = (status: RecentRun["status"]) => {
    if (status === "Passed") return "success";
    if (status === "Running") return "info";
    if (status === "Pending") return "default";
    return "error";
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
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Dashboard
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: 13, mt: 0.75 }}>
            Monitor your API testing activity and performance.
          </Typography>
        </Box>
        <Stack
          direction="row"
          spacing={1.5}
          useFlexGap
          sx={{ flexWrap: "wrap" }}
        >
          <Button
            variant="outlined"
            startIcon={<Plus size={16} />}
            sx={{
              borderColor: "#38383F",
              color: "#E4E4E7",
              borderRadius: 2,
              px: 2,
              py: 1.1,
              "&:hover": { borderColor: "#8B5CF6", bgcolor: "#8B5CF610" },
            }}
          >
            Import API
          </Button>
          <Button
            variant="contained"
            startIcon={<Play size={16} />}
            sx={{
              bgcolor: "#8B5CF6",
              borderRadius: 2,
              px: 2,
              py: 1.1,
              boxShadow: "none",
              "&:hover": { bgcolor: "#7C3AED", boxShadow: "none" },
            }}
          >
            New Test Run
          </Button>
        </Stack>
      </Stack>

      {apiError && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            bgcolor: "#2A171B",
            color: "#FCA5A5",
            border: "1px solid #7F1D1D",
            "& .MuiAlert-icon": { color: "#F87171" },
          }}
        >
          {apiError}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(4, minmax(0, 1fr))",
          },
          gap: 3,
          mb: 3,
          minWidth: 0,
        }}
      >
        <MetricCard
          title="Total Test Runs"
          value={loading ? "—" : String(overview?.total_runs ?? 0)}
          subtitle="Across all API collections"
          icon={Activity}
          accent="#A78BFA"
        />
        <MetricCard
          title="Pass Rate"
          value={
            loading ? "—" : `${Number(overview?.pass_rate ?? 0).toFixed(1)}%`
          }
          subtitle="Based on completed tests"
          icon={CheckCircle2}
          accent="#34D399"
        />
        <MetricCard
          title="Passed Tests"
          value={loading ? "—" : String(overview?.passed_tests ?? 0)}
          subtitle="Successfully executed"
          icon={CheckCircle2}
          accent="#22D3EE"
        />
        <MetricCard
          title="Failed Tests"
          value={loading ? "—" : String(failedTestCount)}
          subtitle="Failed tests and execution errors"
          icon={CircleX}
          accent="#F87171"
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "minmax(0, 1.7fr) minmax(300px, 1fr)",
          },
          gap: 3,
          mb: 3,
          minWidth: 0,
        }}
      >
        <Card sx={{ ...cardSx, minHeight: 390 }}>
          <CardContent sx={cardContentSx}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
              }}
            >
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                  Execution Trends
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ fontSize: 12, mt: 0.75 }}
                >
                  Passed vs failed tests over the last 7 days
                </Typography>
              </Box>
              <Chip
                label="Last 7 days"
                size="small"
                variant="outlined"
                sx={{
                  color: "#A1A1AA",
                  borderColor: "#38383F",
                  fontSize: 11,
                }}
              />
            </Stack>
            <Box
              sx={{
                height: 280,
                mt: 3,
                width: "100%",
                minWidth: 0,
                display: "grid",
                placeItems: "center",
              }}
            >
              {loading ? (
                <CircularProgress size={26} sx={{ color: "#A78BFA" }} />
              ) : executionTrend.length === 0 ? (
                <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                  No execution data available for this period.
                </Typography>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={executionTrend}
                    margin={{ top: 10, right: 12, left: -15, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="#27272A"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      stroke="#71717A"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#A1A1AA", fontSize: 11 }}
                      dy={10}
                    />
                    <YAxis
                      stroke="#71717A"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#A1A1AA", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#18181B",
                        border: "1px solid #38383F",
                        borderRadius: 10,
                        color: "#FAFAFA",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="passed"
                      name="Passed"
                      stroke="#34D399"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="failed"
                      name="Failed"
                      stroke="#F87171"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </Box>
            <Stack direction="row" spacing={3} sx={{ mt: 2 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "#34D399",
                  }}
                />
                <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                  Passed
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "#F87171",
                  }}
                />
                <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                  Failed
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ ...cardSx, minHeight: 390 }}>
          <CardContent sx={cardContentSx}>
            <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
              Failure Distribution
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.75 }}>
              Breakdown by failure category
            </Typography>
            <Box
              sx={{
                height: 220,
                mt: 2,
                width: "100%",
                minWidth: 0,
                display: "grid",
                placeItems: "center",
              }}
            >
              {loading ? (
                <CircularProgress size={26} sx={{ color: "#A78BFA" }} />
              ) : failureData.length === 0 ? (
                <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                  No failure data available.
                </Typography>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={failureData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {failureData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={failureColors[index % failureColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#18181B",
                        border: "1px solid #38383F",
                        borderRadius: 10,
                        color: "#FAFAFA",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Box>
            <Stack spacing={1.75} sx={{ mt: 2 }}>
              {failureData.map((item, index) => (
                <Stack
                  key={item.name}
                  direction="row"
                  spacing={2}
                  sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{ alignItems: "center", minWidth: 0 }}
                  >
                    <Box
                      sx={{
                        width: 9,
                        height: 9,
                        flexShrink: 0,
                        borderRadius: "50%",
                        bgcolor: failureColors[index % failureColors.length],
                      }}
                    />
                    <Typography
                      color="text.secondary"
                      noWrap
                      sx={{ fontSize: 12 }}
                    >
                      {item.name}
                    </Typography>
                  </Stack>
                  <Typography
                    sx={{ fontSize: 12, fontWeight: 600, flexShrink: 0 }}
                  >
                    {totalFailures > 0
                      ? `${Math.round((item.value / totalFailures) * 100)}%`
                      : "0%"}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Card sx={cardSx}>
        <CardContent sx={cardContentSx}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              mb: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                Recent Test Runs
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ fontSize: 12, mt: 0.75 }}
              >
                Latest API execution activity
              </Typography>
            </Box>
            <Button
              size="small"
              endIcon={<ArrowUpRight size={15} />}
              sx={{
                color: "#A78BFA",
                textTransform: "none",
              }}
            >
              View all
            </Button>
          </Stack>
          <Divider sx={{ borderColor: "#27272A" }} />
          {loading ? (
            <Box sx={{ display: "grid", placeItems: "center", py: 5 }}>
              <CircularProgress size={26} sx={{ color: "#A78BFA" }} />
            </Box>
          ) : recentRuns.length === 0 ? (
            <Typography
              color="text.secondary"
              sx={{ fontSize: 13, textAlign: "center", py: 5 }}
            >
              No test runs found yet. Execute an API test to see it here.
            </Typography>
          ) : (
            recentRuns.map((run, index) => (
              <Box key={run.id}>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  spacing={2}
                  sx={{
                    alignItems: { xs: "flex-start", md: "center" },
                    py: 2.5,
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      flexShrink: 0,
                      borderRadius: 2,
                      bgcolor: "#8B5CF620",
                      color: "#A78BFA",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Zap size={18} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                      {run.name}
                    </Typography>
                    <Typography
                      color="text.secondary"
                      sx={{ fontSize: 12, mt: 0.5 }}
                    >
                      {run.endpoint}
                    </Typography>
                  </Box>
                  <Stack
                    direction="row"
                    spacing={2}
                    useFlexGap
                    sx={{
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <Typography color="#34D399" sx={{ fontSize: 12 }}>
                      {run.passed} passed
                    </Typography>
                    <Typography
                      color={run.failed > 0 ? "#F87171" : "text.secondary"}
                      sx={{ fontSize: 12 }}
                    >
                      {run.failed} failed
                    </Typography>
                  </Stack>
                  <Chip
                    size="small"
                    label={run.status}
                    color={statusColor(run.status)}
                    variant="outlined"
                    sx={{ minWidth: 76, justifyContent: "center" }}
                  />
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{
                      alignItems: "center",
                      minWidth: { md: 125 },
                    }}
                  >
                    <Clock3 size={13} color="#71717A" />
                    <Typography
                      color="text.secondary"
                      sx={{ fontSize: 11, whiteSpace: "nowrap" }}
                    >
                      {run.time}
                    </Typography>
                  </Stack>
                </Stack>
                {index !== recentRuns.length - 1 && (
                  <Divider sx={{ borderColor: "#27272A" }} />
                )}
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
