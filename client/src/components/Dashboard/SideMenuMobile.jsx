import React from "react";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import Drawer, { drawerClasses } from "@mui/material/Drawer";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Box from "@mui/material/Box";
import OptionsMenu from "./OptionsMenu";
import MenuItems from "./MenuItems";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toggleMobileMenu } from "../../redux/MobileMenuSlice";
import { useTheme } from "@mui/material/styles";
import { ShowChart } from "@mui/icons-material";

export default function SideMenuMobile() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobileMenuOpen = useSelector(
    (state) => state.mobileMenu.isMobileMenuOpen
  );
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.user.userInfo);
  const initials = (userInfo?.name || "G").trim().charAt(0).toUpperCase();

  return (
    <Drawer
      anchor="left"
      open={isMobileMenuOpen}
      onClose={() => dispatch(toggleMobileMenu())}
      sx={{
        [`& .${drawerClasses.paper}`]: {
          backgroundImage: "none",
          backgroundColor: "background.paper",
          width: 270,
          maxWidth: "82vw",
        },
      }}
    >
      <Stack sx={{ height: "100%" }}>
        <Stack direction="row" sx={{ p: 2, alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: "10px",
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
              color: "#fff",
            }}
          >
            <ShowChart sx={{ fontSize: 19 }} />

          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            PaperLingo
          </Typography>

        </Stack>

        <Divider />

        <List sx={{ px: 1.25, py: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
          {MenuItems.slice(0, -1).map((item) => {
            const active = location.pathname === item.route;
            return (
              <ListItem key={item.route} disablePadding>
                <ListItemButton
                  onClick={() => {
                    navigate(item.route);
                    dispatch(toggleMobileMenu());
                  }}
                  sx={{
                    borderRadius: 2.5,
                    bgcolor: active ? theme.palette.primary.light : "transparent",
                    color: active ? theme.palette.primary.main : theme.palette.text.secondary,
                  }}
                >
                  <ListItemIcon sx={{ color: "inherit", minWidth: 38 }}>
                    {item.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontWeight: active ? 700 : 500,
                      color: active ? theme.palette.text.primary : "inherit",
                    }}
                  />

                </ListItemButton>

              </ListItem>

            );
          })}
        </List>

        <Stack
          direction="row"
          sx={{
            p: 2,
            gap: 1.25,
            alignItems: "center",
            borderTop: "1px solid",
            borderColor: "divider",
            mt: "auto",
            bgcolor: theme.palette.background.alt,
          }}
        >
          <Avatar
            onClick={() => {
              navigate("/profile");
              dispatch(toggleMobileMenu());
            }}
            alt={userInfo ? userInfo.name : "Guest"}
            src={userInfo?.avatar || undefined}
            sx={{
              width: 38,
              height: 38,
              cursor: "pointer",
              bgcolor: theme.palette.primary.main,
              color: "#fff",
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>

          <Box sx={{ mr: "auto", minWidth: 0 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
              {userInfo ? userInfo.name : "Guest"}
            </Typography>

            <Typography variant="caption" noWrap sx={{ color: "text.secondary", display: "block" }}>
              {userInfo ? userInfo.email : ""}
            </Typography>

          </Box>

          <OptionsMenu />
        </Stack>

      </Stack>

    </Drawer>

  );
}
