import { Avatar, Box, IconButton, Typography, Tooltip } from "@mui/material";

import { Bell, ChevronDown, Search } from "lucide-react";

export default function Topbar() {
  return (
    <Box
      component="header"
      sx={{
        height: 64,
        minHeight: 64,
        width: "100%",
        px: { xs: 2, md: 3 },
        boxSizing: "border-box",
        borderBottom: "1px solid",
        borderColor: "divider",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "nowrap",
        bgcolor: "#09090B",
        position: "sticky",
        top: 0,
        zIndex: 1100,
      }}
    >
      {/* Workspace selector */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          minWidth: 0,
          flexShrink: 0,
          cursor: "pointer",
        }}
      >
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 550,
            color: "text.primary",
            whiteSpace: "nowrap",
          }}
        >
          Workspace
        </Typography>

        <ChevronDown size={16} color="#A1A1AA" />
      </Box>

      {/* Right navigation actions */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "nowrap",
          gap: 1.5,
          flexShrink: 0,
        }}
      >
        <Tooltip title="Search">
          <IconButton
            size="small"
            aria-label="Search"
            sx={{ color: "text.secondary" }}
          >
            <Search size={19} strokeWidth={1.8} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Notifications">
          <IconButton
            size="small"
            aria-label="Notifications"
            sx={{ color: "text.secondary" }}
          >
            <Bell size={19} strokeWidth={1.8} />
          </IconButton>
        </Tooltip>

        <Avatar
          sx={{
            width: 32,
            height: 32,
            ml: 0.5,
            bgcolor: "primary.main",
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          C
        </Avatar>
      </Box>
    </Box>
  );
}
