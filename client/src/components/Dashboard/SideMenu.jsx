import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { styled, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { useNavigate, useLocation } from "react-router-dom";
import menuItems from "./MenuItems";
import Avatar from "@mui/material/Avatar";
import OptionsMenu from "./OptionsMenu";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { toggleSidebar } from "../../redux/SidebarSlice";

const drawerWidth = 248;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
  borderRight: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(8)} + 4px)`,
  borderRight: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": closedMixin(theme),
  }),
}));

export default function SideMenu() {
  const theme = useTheme();
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.sidebar.isOpen);
  const navigate = useNavigate();
  const location = useLocation();
  const userInfo = useSelector((state) => state.user.userInfo);

  const initials = (userInfo?.name || "G").trim().charAt(0).toUpperCase();

  return (
    <Box sx={{ display: "flex" }}>
      <Drawer variant="permanent" open={isOpen}>
        <DrawerHeader>
          <IconButton
            onClick={() => dispatch(toggleSidebar())}
            aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
            sx={{ color: theme.palette.primary.main }}
          >
            {isOpen ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>

        </DrawerHeader>

        <Divider />

        <List sx={{ px: 1.25, py: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
          {menuItems.slice(0, -1).map((item) => {
            const active = location.pathname === item.route;
            return (
              <ListItem key={item.route} disablePadding>
                <Tooltip title={isOpen ? "" : item.label} placement="right">
                  <ListItemButton
                    onClick={() => navigate(item.route)}
                    sx={{
                      minHeight: 46,
                      borderRadius: 2.5,
                      justifyContent: isOpen ? "initial" : "center",
                      px: isOpen ? 1.75 : 1.5,
                      background: active
                        ? "linear-gradient(135deg, rgba(124, 92, 250, 0.22), rgba(79, 70, 229, 0.14))"
                        : "transparent",
                      border: active
                        ? `1px solid ${theme.palette.primary.main}44`
                        : "1px solid transparent",
                      color: active
                        ? theme.palette.primary.main
                        : theme.palette.text.secondary,
                      "&:hover": {
                        bgcolor: theme.palette.action.hover,
                        color: theme.palette.text.primary,
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: isOpen ? 1.75 : 0,
                        justifyContent: "center",
                        color: active ? theme.palette.primary.main : "inherit",
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>

                    {isOpen && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontSize: 14,
                          fontWeight: active ? 700 : 500,
                          color: active ? theme.palette.text.primary : "inherit",
                        }}
                      />

                    )}
                  </ListItemButton>

                </Tooltip>

              </ListItem>

            );
          })}
        </List>

        <Stack
          direction="row"
          sx={{
            p: isOpen ? 1.75 : 1.25,
            gap: 1.25,
            alignItems: "center",
            justifyContent: isOpen ? "flex-start" : "center",
            borderTop: "1px solid",
            borderColor: theme.palette.divider,
            mt: "auto",
            bgcolor: theme.palette.background.alt,
          }}
        >
          <Avatar
            onClick={() => navigate("/profile")}
            alt={userInfo ? userInfo.name : "Guest"}
            src={userInfo?.avatar || undefined}
            sx={{
              width: 38,
              height: 38,
              cursor: "pointer",
              bgcolor: theme.palette.primary.main,
              color: "#fff",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {initials}
          </Avatar>

          {isOpen && (
            <>
              <Box
                onClick={() => navigate("/profile")}
                sx={{ mr: "auto", minWidth: 0, cursor: "pointer" }}
              >
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ fontWeight: 700, lineHeight: 1.3 }}
                >
                  {userInfo ? userInfo.name : "Guest"}
                </Typography>

                <Typography
                  variant="caption"
                  noWrap
                  sx={{ color: "text.secondary", display: "block" }}
                >
                  {userInfo ? userInfo.email : ""}
                </Typography>

              </Box>

              <OptionsMenu />
            </>

          )}
        </Stack>

      </Drawer>

    </Box>

  );
}
