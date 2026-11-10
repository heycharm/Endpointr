import { Avatar, Box, IconButton, Typography } from "@mui/material";

import { Bell, ChevronDown, Search } from "lucide-react";

export default function Topbar() {
  return (
    <Box
      sx={{
        height: 68,
        px: 3,
        borderBottom: "1px solid",
        borderColor: "divider",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        bgcolor: "#09090B",
        zIndex: 1000,
      }}
    >
      <Box display="flex" alignItems="center" gap={1}>
        <Typography fontSize={13} color="text.secondary">
          Workspace
        </Typography>
        <ChevronDown size={15} />
      </Box>

      <Box display="flex" alignItems="center" gap={2}>
        <IconButton size="small" sx={{ color: "text.secondary" }}>
          <Search size={19} />
        </IconButton>

        <IconButton size="small" sx={{ color: "text.secondary" }}>
          <Bell size={19} />
        </IconButton>

        <Avatar
          sx={{
            width: 32,
            height: 32,
            bgcolor: "primary.main",
            fontSize: 13,
          }}
        >
          C
        </Avatar>
      </Box>
    </Box>
  );
}
