import {
  Alert,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Typography,
} from "@mui/material";
import {
  X,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock3,
  Activity,
  Code2,
} from "lucide-react";
import type { TestRunDetails } from "../types/testRuns.types";
import AIAnalysisPanel from "./AIAnalysisPanel";

interface ExecutionDetailsDrawerProps {
  open: boolean;
  run: TestRunDetails | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

const statusColors: Record<
  string,
  "success" | "error" | "warning" | "info" | "default"
> = {
  completed: "success",
  passed: "success",
  failed: "error",
  error: "error",
  running: "info",
  pending: "warning",
};

function formatDate(value: string | null) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString();
}

function formatDuration(value: number | null) {
  if (value === null || value === undefined) return "N/A";

  if (value < 1000) return `${value} ms`;

  return `${(value / 1000).toFixed(2)} s`;
}

function formatJson(value: unknown) {
  if (value === null || value === undefined) return "No data";

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function SummaryCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <Box
      sx={{
        border: "1px solid #27272A",
        bgcolor: "#111114",
        borderRadius: 2,
        p: 2,
        minWidth: 0,
      }}
    >
      <Typography color="text.secondary" sx={{ fontSize: 12 }}>
        {label}
      </Typography>

      <Typography
        sx={{
          fontSize: 22,
          fontWeight: 700,
          mt: 1,
          color: accent,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

function JsonBlock({ title, data }: { title: string; data: unknown }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 600,
          mb: 1,
          color: "#A1A1AA",
        }}
      >
        {title}
      </Typography>

      <Box
        sx={{
          bgcolor: "#09090B",
          border: "1px solid #27272A",
          borderRadius: 2,
          p: 2,
          overflow: "auto",
          maxHeight: 350,
        }}
      >
        <Typography
          component="pre"
          sx={{
            m: 0,
            fontSize: 12,
            lineHeight: 1.7,
            fontFamily: "monospace",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            color: "#D4D4D8",
          }}
        >
          {formatJson(data)}
        </Typography>
      </Box>
    </Box>
  );
}

export default function ExecutionDetailsDrawer({
  open,
  run,
  loading,
  error,
  onClose,
}: ExecutionDetailsDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: 600, md: 760 },
            bgcolor: "#09090B",
            color: "#FAFAFA",
            borderLeft: "1px solid #27272A",
          },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 3,
          py: 2.5,
          borderBottom: "1px solid #27272A",
          position: "sticky",
          top: 0,
          bgcolor: "#09090B",
          zIndex: 2,
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: 17 }}>
            Execution Details
          </Typography>

          <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.5 }}>
            Detailed test execution report
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: "#A1A1AA",
            border: "1px solid #27272A",
            borderRadius: 2,
          }}
        >
          <X size={18} />
        </IconButton>
      </Box>

      {/* Content */}
      <Box sx={{ p: { xs: 2, sm: 3 }, overflowY: "auto" }}>
        {loading ? (
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              minHeight: 300,
            }}
          >
            <Activity size={28} color="#A78BFA" />
            <Typography color="text.secondary" sx={{ mt: 2, fontSize: 13 }}>
              Loading execution details...
            </Typography>
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : !run ? (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography color="text.secondary">
              No execution selected.
            </Typography>
          </Box>
        ) : (
          <>
            {/* Run Overview */}
            <Box sx={{ mb: 3 }}>
              <Typography
                sx={{
                  fontSize: 12,
                  color: "#71717A",
                  mb: 1,
                }}
              >
                EXECUTION ID
              </Typography>

              <Typography
                sx={{
                  fontSize: 13,
                  fontFamily: "monospace",
                  wordBreak: "break-all",
                  color: "#A78BFA",
                }}
              >
                {run.id}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
                mb: 3,
              }}
            >
              <Chip
                label={run.status.toUpperCase()}
                color={statusColors[run.status] || "default"}
                size="small"
              />

              <Chip
                label={run.source_type.toUpperCase()}
                size="small"
                variant="outlined"
                sx={{
                  borderColor: "#3F3F46",
                  color: "#D4D4D8",
                }}
              />
            </Box>

            {/* Summary Metrics */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 1.5,
                mb: 3,
              }}
            >
              <SummaryCard
                label="Total Tests"
                value={run.total_tests}
                accent="#E4E4E7"
              />

              <SummaryCard
                label="Pass Rate"
                value={`${Number(run.pass_rate || 0).toFixed(1)}%`}
                accent="#34D399"
              />

              <SummaryCard
                label="Passed"
                value={run.passed_tests}
                accent="#34D399"
              />

              <SummaryCard
                label="Failed"
                value={run.failed_tests}
                accent="#F87171"
              />

              <SummaryCard label="Errors" value={run.errors} accent="#FBBF24" />

              <SummaryCard
                label="Started"
                value={formatDate(run.started_at)}
                accent="#A78BFA"
              />
            </Box>

            {/* Endpoint Information */}
            <Box
              sx={{
                border: "1px solid #27272A",
                bgcolor: "#111114",
                borderRadius: 2,
                p: 2,
                mb: 3,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 2,
                }}
              >
                <Code2 size={16} color="#22D3EE" />

                <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                  Endpoint Information
                </Typography>
              </Box>

              {run.server_url && (
                <Typography
                  sx={{
                    fontSize: 12,
                    color: "#A1A1AA",
                    mb: 1,
                    wordBreak: "break-all",
                  }}
                >
                  {run.server_url}
                </Typography>
              )}

              {run.operation_method && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <Chip
                    label={run.operation_method.toUpperCase()}
                    size="small"
                    sx={{
                      bgcolor: "#164E63",
                      color: "#67E8F9",
                      fontWeight: 700,
                    }}
                  />

                  <Typography
                    sx={{
                      fontSize: 13,
                      fontFamily: "monospace",
                      color: "#D4D4D8",
                      wordBreak: "break-all",
                    }}
                  >
                    {run.operation_path || "/"}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Timeline */}
            <Box sx={{ mb: 3 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 2 }}>
                Execution Timeline
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                <Box
                  sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}
                >
                  <Clock3 size={16} color="#A78BFA" />

                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                      Started
                    </Typography>

                    <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                      {formatDate(run.started_at)}
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}
                >
                  <CheckCircle2 size={16} color="#34D399" />

                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                      Completed
                    </Typography>

                    <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                      {formatDate(run.completed_at)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ borderColor: "#27272A", my: 3 }} />
            {run.failed_tests + run.errors > 0 && (
              <AIAnalysisPanel runId={run.id} />
            )}
            {/* Test Results */}
            <Box sx={{ mb: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 2,
                  mb: 2,
                }}
              >
                <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                  Test Results
                </Typography>

                <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                  {run.results?.length || 0} test cases
                </Typography>
              </Box>

              {!run.results || run.results.length === 0 ? (
                <Box
                  sx={{
                    border: "1px dashed #27272A",
                    borderRadius: 2,
                    py: 5,
                    textAlign: "center",
                  }}
                >
                  <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                    No individual test results found.
                  </Typography>
                </Box>
              ) : (
                <Box>
                  {run.results.map((result, index) => {
                    const isPassed = result.status === "passed";
                    const isError = result.status === "error";

                    const ResultIcon = isPassed
                      ? CheckCircle2
                      : isError
                        ? AlertCircle
                        : XCircle;

                    const resultColor = isPassed
                      ? "#34D399"
                      : isError
                        ? "#FBBF24"
                        : "#F87171";

                    return (
                      <Accordion
                        key={result.id}
                        disableGutters
                        sx={{
                          bgcolor: "#111114",
                          border: "1px solid #27272A",
                          borderRadius: "8px !important",
                          mb: 1.5,
                          "&:before": { display: "none" },
                          boxShadow: "none",
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<ChevronDown size={16} color="#A1A1AA" />}
                          sx={{
                            px: 2,
                            py: 0.5,
                            "& .MuiAccordionSummary-content": {
                              minWidth: 0,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.5,
                              width: "100%",
                              minWidth: 0,
                            }}
                          >
                            <ResultIcon size={17} color={resultColor} />

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                sx={{
                                  fontSize: 12,
                                  fontWeight: 600,
                                  wordBreak: "break-word",
                                }}
                              >
                                {result.test_case_name ||
                                  `Test Case ${index + 1}`}
                              </Typography>

                              <Typography
                                color="text.secondary"
                                sx={{ fontSize: 11, mt: 0.5 }}
                              >
                                {result.category || "General"}
                              </Typography>
                            </Box>

                            <Chip
                              label={result.status.toUpperCase()}
                              size="small"
                              color={statusColors[result.status] || "default"}
                              sx={{ fontSize: 10 }}
                            />
                          </Box>
                        </AccordionSummary>

                        <AccordionDetails sx={{ px: 2, pb: 2 }}>
                          {result.description && (
                            <Typography
                              color="text.secondary"
                              sx={{ fontSize: 12, mb: 2 }}
                            >
                              {result.description}
                            </Typography>
                          )}

                          {/* Status Code */}
                          <Box
                            sx={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 1,
                              mb: 2,
                            }}
                          >
                            <Chip
                              label={`Actual: ${result.actual_status_code ?? "N/A"}`}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor: "#3F3F46",
                                color: "#D4D4D8",
                              }}
                            />

                            <Chip
                              label={`Expected: ${
                                result.expected_status_codes?.join(", ") ||
                                "N/A"
                              }`}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor: "#3F3F46",
                                color: "#D4D4D8",
                              }}
                            />

                            <Chip
                              label={`Duration: ${formatDuration(result.duration_ms)}`}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor: "#3F3F46",
                                color: "#D4D4D8",
                              }}
                            />
                          </Box>

                          {/* Error */}
                          {result.error && (
                            <Alert
                              severity="error"
                              sx={{
                                mb: 2,
                                bgcolor: "#2A171B",
                                border: "1px solid #7F1D1D",
                                color: "#FCA5A5",
                                "& .MuiAlert-icon": { color: "#F87171" },
                              }}
                            >
                              {result.error}
                            </Alert>
                          )}

                          {/* Request */}
                          <JsonBlock
                            title="Test Case / Request"
                            data={result.test_case}
                          />

                          {/* Response Headers */}
                          <JsonBlock
                            title="Response Headers"
                            data={result.response_headers}
                          />

                          {/* Response Body */}
                          <JsonBlock
                            title="Response Body"
                            data={result.response_body}
                          />
                        </AccordionDetails>
                      </Accordion>
                    );
                  })}
                </Box>
              )}
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}
