import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { RotateCcw, Filter } from "lucide-react";
import type { TestRunStatus, TestRunSourceType } from "../types/testRuns.types";

interface ExecutionHistoryFiltersProps {
  status: TestRunStatus | "";
  sourceType: TestRunSourceType | "";
  onStatusChange: (value: TestRunStatus | "") => void;
  onSourceTypeChange: (value: TestRunSourceType | "") => void;
  onReset: () => void;
}

export default function ExecutionHistoryFilters({
  status,
  sourceType,
  onStatusChange,
  onSourceTypeChange,
  onReset,
}: ExecutionHistoryFiltersProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "center" },
        justifyContent: "space-between",
        gap: 2,
        flexWrap: "wrap",
        mb: 3,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Filter size={17} color="#A78BFA" />

        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Filters</Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.5,
          flex: 1,
          justifyContent: { sm: "flex-end" },
        }}
      >
        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 160 } }}>
          <InputLabel id="execution-status-label">Status</InputLabel>

          <Select
            labelId="execution-status-label"
            value={status}
            label="Status"
            onChange={(event) =>
              onStatusChange(event.target.value as TestRunStatus | "")
            }
            sx={{
              borderRadius: 2,
              fontSize: 13,
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#38383F",
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "#8B5CF6",
              },
            }}
          >
            <MenuItem value="">All statuses</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="failed">Failed</MenuItem>
            <MenuItem value="running">Running</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 160 } }}>
          <InputLabel id="execution-source-label">Source</InputLabel>

          <Select
            labelId="execution-source-label"
            value={sourceType}
            label="Source"
            onChange={(event) =>
              onSourceTypeChange(event.target.value as TestRunSourceType | "")
            }
            sx={{
              borderRadius: 2,
              fontSize: 13,
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#38383F",
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "#8B5CF6",
              },
            }}
          >
            <MenuItem value="">All sources</MenuItem>
            <MenuItem value="single">Single API</MenuItem>
            <MenuItem value="batch">Batch</MenuItem>
            <MenuItem value="openapi">OpenAPI</MenuItem>
          </Select>
        </FormControl>

        <Button
          variant="outlined"
          startIcon={<RotateCcw size={15} />}
          onClick={onReset}
          sx={{
            minWidth: { xs: "100%", sm: "auto" },
            borderColor: "#38383F",
            color: "#A1A1AA",
            borderRadius: 2,
            px: 2,
            whiteSpace: "nowrap",
            "&:hover": {
              borderColor: "#8B5CF6",
              color: "#C4B5FD",
              bgcolor: "#8B5CF610",
            },
          }}
        >
          Reset
        </Button>
      </Box>
    </Box>
  );
}
