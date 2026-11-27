import {
  Box,
  FormControl,
  MenuItem,
  Select,
  Typography,
  Pagination,
} from "@mui/material";

interface ExecutionHistoryPaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function ExecutionHistoryPagination({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
}: ExecutionHistoryPaginationProps) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  if (total === 0) return null;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: 2,
        mt: 3,
        pt: 2.5,
        borderTop: "1px solid #27272A",
      }}
    >
      {/* Record Count + Page Size */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography color="text.secondary" sx={{ fontSize: 12 }}>
          Showing{" "}
          <Box component="span" sx={{ color: "#FAFAFA", fontWeight: 600 }}>
            {start}–{end}
          </Box>{" "}
          of{" "}
          <Box component="span" sx={{ color: "#FAFAFA", fontWeight: 600 }}>
            {total}
          </Box>
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography color="text.secondary" sx={{ fontSize: 12 }}>
            Rows
          </Typography>

          <FormControl size="small">
            <Select
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              sx={{
                minWidth: 72,
                fontSize: 12,
                height: 32,
                color: "#FAFAFA",
                bgcolor: "#111114",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#27272A",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#52525B",
                },
                "& .MuiSvgIcon-root": {
                  color: "#A1A1AA",
                },
              }}
              MenuProps={{
                slotProps: {
                  paper: {
                    sx: {
                      bgcolor: "#111114",
                      color: "#FAFAFA",
                      border: "1px solid #27272A",
                    },
                  },
                },
              }}
            >
              {[10, 25, 50].map((option) => (
                <MenuItem key={option} value={option} sx={{ fontSize: 12 }}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Page Navigation */}
      <Pagination
        count={Math.max(totalPages, 1)}
        page={page}
        onChange={(_, newPage) => onPageChange(newPage)}
        size="small"
        shape="rounded"
        siblingCount={1}
        boundaryCount={1}
        sx={{
          "& .MuiPaginationItem-root": {
            color: "#A1A1AA",
            border: "1px solid #27272A",
            bgcolor: "#111114",
          },
          "& .MuiPaginationItem-root:hover": {
            bgcolor: "#27272A",
          },
          "& .Mui-selected": {
            bgcolor: "#8B5CF6 !important",
            color: "#FFFFFF !important",
            borderColor: "#8B5CF6",
          },
          "& .MuiPaginationItem-ellipsis": {
            border: "none",
            bgcolor: "transparent",
          },
        }}
      />
    </Box>
  );
}
