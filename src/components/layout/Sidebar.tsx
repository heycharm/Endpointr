import {
  Box,
  Button,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";

import {
  Activity,
  Bot,
  Braces,
  Folder,
  History,
  LayoutDashboard,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
// import { useAuth } from "../../contexts/AuthContext";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, path: "/" },
  { label: "API Workspace", icon: Braces, path: "/api-workspace" },
  { label: "Collections", icon: Folder },
  { label: "AI Testing", icon: Bot },
  { label: "Test Runs", icon: History },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  // const { user, logout } = useAuth();

  // const handleLogout = async () => {
  //   try {
  //     await logout();
  //     navigate("/login", { replace: true });
  //   } catch (error) {
  //     console.error("Logout failed:", error);
  //   }
  // };

  return (
    <Box
      sx={{
        width: 250,
        height: "100vh",
        position: "fixed",
        top: 0,
        left: 0,
        bgcolor: "#0D0D10",
        borderRight: "1px solid",
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
        zIndex: 1200,
      }}
    >
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              bgcolor: "primary.main",
              display: "grid",
              placeItems: "center",
            }}
          >
            <ShieldCheck size={21} color="white" />
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 18 }}>
              Endpointr
            </Typography>
            <Typography variant="caption" color="text.secondary">
              API Intelligence Platform
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider />

      <Box sx={{ px: 2, pt: 3 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ px: 1.5, fontWeight: 600 }}
        >
          WORKSPACE
        </Typography>

        <List sx={{ mt: 1 }}>
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.path === location.pathname;

            return (
              <ListItemButton
                key={item.label}
                disabled={!item.path}
                selected={active}
                onClick={() => item.path && navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  color: active ? "primary.light" : "text.secondary",
                  "&.Mui-selected": {
                    bgcolor: "rgba(139,92,246,0.12)",
                  },
                  "&.Mui-selected:hover": {
                    bgcolor: "rgba(139,92,246,0.18)",
                  },
                  "&.Mui-disabled": {
                    opacity: 0.5,
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
                  <Icon size={18} />
                </ListItemIcon>

                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: 13,
                        fontWeight: active ? 600 : 400,
                      },
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Box sx={{ mt: "auto", p: 2 }}>
        <Divider sx={{ mb: 2 }} />

        <Button
          fullWidth
          startIcon={<Settings size={17} />}
          sx={{
            justifyContent: "flex-start",
            color: "text.secondary",
            px: 1.5,
          }}
        >
          Settings
        </Button>

        <Box
          sx={{
            mt: 2,
            p: 1.5,
            borderRadius: 2,
            bgcolor: "#18181B",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Activity size={18} color="#22C55E" />

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
              All systems operational
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Local environment
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
