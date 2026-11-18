import { useState } from "react";
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Tooltip,
  ListItemIcon,
} from "@mui/material";

import { Bell, ChevronDown, LogOut, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function Topbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleMenuClose();

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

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

        <Tooltip title="Account">
          <IconButton
            onClick={handleProfileClick}
            size="small"
            aria-label="Account menu"
            aria-controls={menuOpen ? "profile-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={menuOpen ? "true" : undefined}
            sx={{ ml: 0.5, p: 0 }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: "primary.main",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {user?.fullName?.charAt(0).toUpperCase() || "U"}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          id="profile-menu"
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          slotProps={{
            paper: {
              sx: {
                mt: 1.5,
                minWidth: 220,
                bgcolor: "#18181B",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
              },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
              {user?.fullName || "User"}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              {user?.email || ""}
            </Typography>
          </Box>

          <Divider />

          <MenuItem
            onClick={handleLogout}
            sx={{
              py: 1.2,
              fontSize: 13,
              color: "error.light",
            }}
          >
            <ListItemIcon sx={{ color: "inherit", minWidth: 32 }}>
              <LogOut size={17} />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}
