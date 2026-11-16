import type { ElementType } from "react";

import {
  Box,
  Card,
  CardContent,
  Chip,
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

// Mock execution data
const executionTrend = [
  { day: "Mon", passed: 72, failed: 8 },
  { day: "Tue", passed: 85, failed: 12 },
  { day: "Wed", passed: 78, failed: 6 },
  { day: "Thu", passed: 95, failed: 9 },
  { day: "Fri", passed: 88, failed: 11 },
  { day: "Sat", passed: 105, failed: 5 },
  { day: "Sun", passed: 110, failed: 7 },
];

const failureData = [
  { name: "Assertion failures", value: 42 },
  { name: "Server errors", value: 28 },
  { name: "Timeouts", value: 18 },
  { name: "Network errors", value: 12 },
];

const failureColors = ["#F87171", "#FBBF24", "#A78BFA", "#22D3EE"];

const recentRuns = [
  {
    name: "User API - Regression",
    endpoint: "POST /users",
    time: "2 minutes ago",
    passed: 12,
    failed: 2,
    status: "Failed",
  },
  {
    name: "Authentication API",
    endpoint: "POST /auth/login",
    time: "18 minutes ago",
    passed: 8,
    failed: 0,
    status: "Passed",
  },
  {
    name: "Product API - Smoke Test",
    endpoint: "GET /products",
    time: "1 hour ago",
    passed: 15,
    failed: 0,
    status: "Passed",
  },
  {
    name: "Payment API",
    endpoint: "POST /payments",
    time: "3 hours ago",
    passed: 6,
    failed: 1,
    status: "Failed",
  },
];

const cardSx = {
  height: "100%",
  minWidth: 0,
  background: "#111114",
  border: "1px solid #27272A",
  borderRadius: 3,
  boxShadow: "none",
};

const cardContentSx = {
  p: 3,
  "&:last-child": {
    pb: 3,
  },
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
          <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 500 }}>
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

        <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<Plus size={16} />}
            sx={{
              borderColor: "#38383F",
              color: "#E4E4E7",
              borderRadius: 2,
              px: 2,
              py: 1.1,
              "&:hover": {
                borderColor: "#8B5CF6",
                bgcolor: "#8B5CF610",
              },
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
              "&:hover": {
                bgcolor: "#7C3AED",
                boxShadow: "none",
              },
            }}
          >
            New Test Run
          </Button>
        </Stack>
      </Stack>

      {/* KPI Cards */}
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
          value="128"
          subtitle="Across all API collections"
          icon={Activity}
          accent="#A78BFA"
        />

        <MetricCard
          title="Pass Rate"
          value="92.5%"
          subtitle="Based on completed tests"
          icon={CheckCircle2}
          accent="#34D399"
        />

        <MetricCard
          title="Passed Tests"
          value="842"
          subtitle="Successfully executed"
          icon={CheckCircle2}
          accent="#22D3EE"
        />

        <MetricCard
          title="Failed Tests"
          value="68"
          subtitle="Require investigation"
          icon={CircleX}
          accent="#F87171"
        />
      </Box>

      {/* Analytics Section */}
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
        {/* Execution Trends */}
        <Card sx={{ ...cardSx, minHeight: 390 }}>
          <CardContent sx={cardContentSx}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{ justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" } }}
            >
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                  Execution Trends
                </Typography>

                <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.75 }}>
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
              }}
            >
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
            </Box>

            <Stack direction="row" spacing={3} sx={{ mt: 2 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Box
                  sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#34D399" }}
                />
                <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                  Passed
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Box
                  sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#F87171" }}
                />
                <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                  Failed
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* Failure Distribution */}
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
              }}
            >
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
                      <Cell key={entry.name} fill={failureColors[index]} />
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
            </Box>

            <Stack spacing={1.75} sx={{ mt: 2 }}>
              {failureData.map((item, index) => (
                <Stack
                  key={item.name}
                  direction="row"
                  spacing={2}
                  sx={{ justifyContent: "space-between", alignItems: "center" }}
                >
                  <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{ alignItems: "center", minWidth: 0 }}
                  >
                    <Box
                      sx={{ width: 9, height: 9, flexShrink: 0, borderRadius: "50%", bgcolor: failureColors[index] }}
                    />

                    <Typography color="text.secondary" noWrap sx={{ fontSize: 12 }}>
                      {item.name}
                    </Typography>
                  </Stack>

                  <Typography sx={{ fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
                    {item.value}%
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* Recent Test Runs */}
      <Card sx={cardSx}>
        <CardContent sx={cardContentSx}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, mb: 2 }}
          >
            <Box>
              <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                Recent Test Runs
              </Typography>

              <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.75 }}>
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

          {recentRuns.map((run, index) => (
            <Box key={run.name}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                sx={{ alignItems: { xs: "flex-start", md: "center" }, py: 2.5, minWidth: 0 }}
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

                  <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.5 }}>
                    {run.endpoint}
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  spacing={2}
                  useFlexGap
                  sx={{ alignItems: "center", flexWrap: "wrap" }}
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
                  color={run.status === "Passed" ? "success" : "error"}
                  variant="outlined"
                  sx={{
                    minWidth: 76,
                    justifyContent: "center",
                  }}
                />

                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: "center", minWidth: { md: 125 } }}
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
          ))}
        </CardContent>
      </Card>
    </Box>
  );
}
