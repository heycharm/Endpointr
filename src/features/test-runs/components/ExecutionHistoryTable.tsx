import {
  Box,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { Eye, Trash2, Zap } from "lucide-react";
import type { TestRun } from "../types/testRuns.types";

interface ExecutionHistoryTableProps {
  runs: TestRun[];
  loading: boolean;
  onView: (runId: string) => void;
  onDelete: (runId: string) => void;
}

function getStatusColor(status: string) {
  switch (status?.toLowerCase()) {
    case "completed":
      return "success";
    case "failed":
      return "error";
    case "running":
      return "info";
    case "pending":
      return "warning";
    default:
      return "default";
  }
}

function getSourceLabel(sourceType: string) {
  switch (sourceType?.toLowerCase()) {
    case "single":
      return "Single";
    case "batch":
      return "Batch";
    case "openapi":
      return "OpenAPI";
    case "suite":
      return "Suite";
    default:
      return sourceType || "Unknown";
  }
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getEndpoint(run: TestRun) {
  const method = run.operation_method?.toUpperCase();
  const path = run.operation_path;

  if (method && path) return `${method} ${path}`;
  if (path) return path;
  if (run.server_url) return run.server_url;

  return "API execution";
}

export default function ExecutionHistoryTable({
  runs,
  loading,
  onView,
  onDelete,
}: ExecutionHistoryTableProps) {
  return (
    <TableContainer
      sx={{
        width: "100%",
        overflowX: "auto",
        border: "1px solid #27272A",
        borderRadius: 2,
      }}
    >
      <Table
        size="medium"
        sx={{
          minWidth: 1050,
          "& .MuiTableCell-root": {
            borderColor: "#27272A",
          },
        }}
      >
        <TableHead>
          <TableRow
            sx={{
              bgcolor: "#18181B",
              "& .MuiTableCell-root": {
                color: "#A1A1AA",
                fontSize: 11,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.6px",
                whiteSpace: "nowrap",
                py: 1.8,
              },
            }}
          >
            <TableCell>Execution</TableCell>
            <TableCell>Source</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="center">Tests</TableCell>
            <TableCell align="center">Pass Rate</TableCell>
            <TableCell>Executed At</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={7}>
                <Box
                  sx={{
                    py: 5,
                    textAlign: "center",
                    color: "text.secondary",
                  }}
                >
                  Loading executions...
                </Box>
              </TableCell>
            </TableRow>
          ) : runs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7}>
                <Box
                  sx={{
                    py: 6,
                    textAlign: "center",
                  }}
                >
                  <Typography
                    sx={{
                      color: "#A1A1AA",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    No executions found
                  </Typography>

                  <Typography
                    sx={{
                      color: "#71717A",
                      fontSize: 12,
                      mt: 0.75,
                    }}
                  >
                    Try changing or resetting your filters.
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            runs.map((run) => {
              const totalTests = Number(run.total_tests || 0);
              const passed = Number(run.passed_tests || 0);
              const failed = Number(run.failed_tests || 0);
              const errors = Number(run.errors || 0);
              const passRate = Number(run.pass_rate || 0);

              return (
                <TableRow
                  key={run.id}
                  hover
                  sx={{
                    transition: "background-color 0.15s ease",
                    "&:hover": {
                      bgcolor: "#18181B",
                    },
                    "& .MuiTableCell-root": {
                      py: 2,
                    },
                  }}
                >
                  {/* Execution / Endpoint */}
                  <TableCell sx={{ minWidth: 260 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1.5,
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          flexShrink: 0,
                          borderRadius: 2,
                          bgcolor: "#8B5CF618",
                          color: "#A78BFA",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        <Zap size={17} />
                      </Box>

                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#F4F4F5",
                            mb: 0.5,
                          }}
                        >
                          {run.operation_id || "Test Execution"}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 11,
                            color: "#A1A1AA",
                            wordBreak: "break-word",
                          }}
                        >
                          {getEndpoint(run)}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Source */}
                  <TableCell>
                    <Chip
                      size="small"
                      label={getSourceLabel(run.source_type)}
                      variant="outlined"
                      sx={{
                        borderColor: "#38383F",
                        color: "#A1A1AA",
                        fontSize: 11,
                        height: 24,
                      }}
                    />
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Chip
                      size="small"
                      label={run.status}
                      color={getStatusColor(run.status)}
                      variant="outlined"
                      sx={{
                        textTransform: "capitalize",
                        fontSize: 11,
                        minWidth: 80,
                        justifyContent: "center",
                      }}
                    />
                  </TableCell>

                  {/* Test counts */}
                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.5,
                        alignItems: "center",
                      }}
                    >
                      <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                        {passed}/{totalTests}
                      </Typography>

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          fontSize: 10,
                        }}
                      >
                        <Typography
                          component="span"
                          sx={{ color: "#34D399", fontSize: 10 }}
                        >
                          {passed} passed
                        </Typography>

                        <Typography
                          component="span"
                          sx={{ color: "#F87171", fontSize: 10 }}
                        >
                          {failed} failed
                        </Typography>

                        {errors > 0 && (
                          <Typography
                            component="span"
                            sx={{ color: "#FBBF24", fontSize: 10 }}
                          >
                            {errors} errors
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Pass rate */}
                  <TableCell align="center">
                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        color:
                          passRate >= 80
                            ? "#34D399"
                            : passRate >= 50
                              ? "#FBBF24"
                              : "#F87171",
                      }}
                    >
                      {passRate.toFixed(1)}%
                    </Typography>
                  </TableCell>

                  {/* Date */}
                  <TableCell sx={{ minWidth: 150 }}>
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "#A1A1AA",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatDate(run.created_at)}
                    </Typography>
                  </TableCell>

                  {/* Actions */}
                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 0.5,
                      }}
                    >
                      <Tooltip title="View execution details">
                        <IconButton
                          size="small"
                          onClick={() => onView(run.id)}
                          sx={{
                            color: "#A1A1AA",
                            "&:hover": {
                              color: "#A78BFA",
                              bgcolor: "#8B5CF618",
                            },
                          }}
                        >
                          <Eye size={17} />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete execution">
                        <IconButton
                          size="small"
                          onClick={() => onDelete(run.id)}
                          sx={{
                            color: "#71717A",
                            "&:hover": {
                              color: "#F87171",
                              bgcolor: "#EF444418",
                            },
                          }}
                        >
                          <Trash2 size={17} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
