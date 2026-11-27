import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { AlertTriangle, Trash2 } from "lucide-react";
import type { TestRun } from "../types/testRuns.types";

interface DeleteRunDialogProps {
  open: boolean;
  run: TestRun | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteRunDialog({
  open,
  run,
  loading,
  error,
  onClose,
  onConfirm,
}: DeleteRunDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: "#111114",
            color: "#FAFAFA",
            border: "1px solid #27272A",
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              display: "grid",
              placeItems: "center",
              borderRadius: 2,
              bgcolor: "#7F1D1D30",
              color: "#F87171",
            }}
          >
            <AlertTriangle size={20} />
          </Box>

          <Typography sx={{ fontSize: 16, fontWeight: 700 }}>
            Delete Execution
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography color="text.secondary" sx={{ fontSize: 13, mb: 2 }}>
          Are you sure you want to delete this execution record? This action
          cannot be undone.
        </Typography>

        {run && (
          <Box
            sx={{
              p: 2,
              bgcolor: "#09090B",
              border: "1px solid #27272A",
              borderRadius: 2,
            }}
          >
            <Typography sx={{ fontSize: 12, fontWeight: 600, mb: 1 }}>
              Execution Information
            </Typography>

            {run.operation_method && (
              <Typography
                sx={{
                  fontSize: 12,
                  color: "#22D3EE",
                  fontWeight: 700,
                  mb: 0.5,
                }}
              >
                {run.operation_method.toUpperCase()}
              </Typography>
            )}

            {run.operation_path && (
              <Typography
                sx={{
                  fontSize: 12,
                  color: "#D4D4D8",
                  fontFamily: "monospace",
                  wordBreak: "break-all",
                  mb: 1,
                }}
              >
                {run.operation_path}
              </Typography>
            )}

            <Typography
              sx={{
                fontSize: 11,
                color: "#71717A",
                fontFamily: "monospace",
                wordBreak: "break-all",
              }}
            >
              ID: {run.id}
            </Typography>
          </Box>
        )}

        {error && (
          <Alert
            severity="error"
            sx={{
              mt: 2,
              bgcolor: "#2A171B",
              color: "#FCA5A5",
              border: "1px solid #7F1D1D",
              "& .MuiAlert-icon": {
                color: "#F87171",
              },
            }}
          >
            {error}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={loading}
          sx={{
            color: "#A1A1AA",
            textTransform: "none",
          }}
        >
          Cancel
        </Button>

        <Button
          onClick={onConfirm}
          disabled={loading || !run}
          variant="contained"
          startIcon={loading ? undefined : <Trash2 size={16} />}
          sx={{
            bgcolor: "#DC2626",
            color: "#FFFFFF",
            textTransform: "none",
            "&:hover": {
              bgcolor: "#B91C1C",
            },
            "&.Mui-disabled": {
              bgcolor: "#7F1D1D",
              color: "#A1A1AA",
            },
          }}
        >
          {loading ? "Deleting..." : "Delete Execution"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
