import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CssBaseline,
  Grid,
  Snackbar,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import SideMenu from "../../components/Dashboard/SideMenu.jsx";
import SideMenuMobile from "../../components/Dashboard/SideMenuMobile.jsx";
import Header from "../../components/Dashboard/Header.jsx";
import ProfileButton from "../../components/Profile/ProfileButton.jsx";
import { useSelector, useDispatch } from "react-redux";
import { setUser, selectUserInfo } from "../../redux/UserSlice.js";
import { getProfile, updateProfile } from "../../api/auth.js";
import "./profile.css";

const Profile = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const userInfo = useSelector(selectUserInfo) || {};

  const [isEditable, setIsEditable] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [age, setAge] = useState("");
  const [avatar, setAvatar] = useState("");
  const [saving, setSaving] = useState(false);

  const [notice, setNotice] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showNotice = (message, severity = "success") => {
    setNotice({ open: true, message, severity });
  };

  const applyProfile = (profile) => {
    setName(profile.name || "");
    setEmail(profile.email || "");
    setUsername(profile.username || "");
    setAge(profile.age ?? "");
    setAvatar(profile.avatar || "");
  };

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        if (!active) return;
        dispatch(setUser(profile));
        applyProfile(profile);
      } catch (error) {
        if (active) {
          showNotice(error.message || "Could not load profile.", "error");
        }
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [dispatch]);

  const handleCancelEdit = () => {
    applyProfile(userInfo);
    setIsEditable(false);
  };

  const handleSave = async (event) => {
    event?.preventDefault?.();
    if (saving) return;

    const parsedAge = Number(age);
    if (
      age === "" ||
      !Number.isInteger(parsedAge) ||
      parsedAge < 1 ||
      parsedAge > 120
    ) {
      showNotice("Age must be between 1 and 120.", "error");
      return;
    }

    if (!name.trim() || !username.trim()) {
      showNotice("Name and username cannot be empty.", "error");
      return;
    }

    const updatedFields = {
      name: name.trim(),
      username: username.trim(),
      age: parsedAge,
      avatar,
    };

    setSaving(true);
    try {
      const updatedUser = await updateProfile(updatedFields);
      if (!updatedUser || !updatedUser.id) {
        throw new Error("The server did not return the saved profile.");
      }

      dispatch(setUser(updatedUser));
      applyProfile(updatedUser);
      setIsEditable(false);
      showNotice("Profile saved successfully.", "success");
    } catch (error) {
      showNotice(error.message || "Profile could not be saved.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      showNotice("Choose a JPG or PNG image.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showNotice("Choose an image smaller than 2 MB.", "error");
      event.target.value = "";
      return;
    }

    try {
      const base64 = await convertToBase64(file);
      setAvatar(base64);
    } catch {
      showNotice("Could not read the selected image.", "error");
    }
  };

  const fieldProps = {
    fullWidth: true,
    disabled: !isEditable || saving,
    size: "small",
    sx: {
      "& .MuiInputBase-input.Mui-disabled": {
        WebkitTextFillColor: theme.palette.text.primary,
        opacity: 0.78,
      },
    },
  };

  return (
    <>
      <CssBaseline enableColorScheme />

      <Box sx={{ display: "flex", minHeight: "100vh", width: "100%" }}>
        <Box sx={{ display: { xs: "none", md: "block" }, flexShrink: 0 }}>
          <SideMenu />
        </Box>

        <Box sx={{ display: { xs: "block", md: "none" }, flexShrink: 0 }}>
          <SideMenuMobile />
        </Box>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            mt: { xs: 8, md: 9 },
            px: { xs: 1.5, sm: 3, md: 4 },
            py: 3,
            backgroundColor: theme.palette.background.default,
          }}
        >
          <Header />

          <div className="profile-container">
            <div className="profile-banner">
              <div className="profile-banner-inner">
                <div>
                  <h1>Hello, {name || "Trader"}!</h1>

                  <p>
                    Manage your personal profile details and avatar settings.
                  </p>

                </div>

                <div className="profile-actions">
                  {!isEditable ? (
                    <ProfileButton
                      disabled={saving}
                      onClick={() => setIsEditable(true)}
                      label="Edit Profile"
                      svgPath="M19.045 7.401c.378-.378.586-.88.586-1.414s-.208-1.036-.586-1.414l-1.586-1.586c-.378-.378-.88-.586-1.414-.586s-1.036.208-1.413.585L4 13.585V18h4.413L19.045 7.401z"
                    />
                  ) : (
                    <>
                      <Button
                        variant="outlined"
                        disabled={saving}
                        onClick={handleCancelEdit}
                        sx={{
                          minHeight: 44,
                          borderColor: "rgba(255,255,255,0.5)",
                          color: "#fff",
                          "&:hover": {
                            borderColor: "#fff",
                            backgroundColor: "rgba(255,255,255,0.1)",
                          },
                        }}
                      >
                        Cancel
                      </Button>

                      <Button
                        variant="contained"
                        disabled={saving}
                        onClick={handleSave}
                        sx={{
                          minWidth: 128,
                          minHeight: 44,
                          backgroundColor: "#fff",
                          color: "#5b3df5",
                          fontWeight: 700,
                          "&:hover": { backgroundColor: "#f1f5f9" },
                        }}
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </Button>

                    </>

                  )}
                </div>

              </div>

            </div>

            <div className="profile-grid">
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h4" sx={{ mb: 2.5 }}>
                    Account Details
                  </Typography>

                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        {...fieldProps}
                        label="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />

                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        {...fieldProps}
                        label="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />

                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        {...fieldProps}
                        label="Age"
                        type="number"
                        value={age}
                        inputProps={{ min: 1, max: 120 }}
                        onChange={(e) => setAge(e.target.value)}
                      />

                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        disabled
                        size="small"
                        label="Verified Email"
                        value={email}
                        sx={{
                          "& .MuiInputBase-input.Mui-disabled": {
                            WebkitTextFillColor: theme.palette.text.secondary,
                          },
                        }}
                      />

                    </Grid>

                  </Grid>

                </CardContent>

              </Card>

              <Card>
                <CardContent
                  sx={{
                    p: 3,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                  }}
                >
                  <div className="profile-avatar-wrap">
                    <img
                      src={avatar || "/defaultProfile2.jpg"}
                      alt="Profile"
                    />
                    {isEditable && (
                      <label htmlFor="file-upload" className="profile-avatar-overlay">
                        <CameraAltRoundedIcon />
                      </label>

                    )}
                    <input
                      type="file"
                      id="file-upload"
                      accept="image/jpeg,image/png"
                      hidden
                      disabled={!isEditable || saving}
                      onChange={handleFileChange}
                    />

                  </div>

                  <Typography variant="h5" fontWeight={700}>
                    {name || "PaperLingo Trader"}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    @{username || "trader"}
                  </Typography>

                  {isEditable && (
                    <Button
                      component="label"
                      htmlFor="file-upload"
                      size="small"
                      variant="outlined"
                      startIcon={<CameraAltRoundedIcon />}
                    >
                      Change Photo
                    </Button>

                  )}
                </CardContent>

              </Card>

            </div>

          </div>

        </Box>

      </Box>

      <Snackbar
        open={notice.open}
        autoHideDuration={5000}
        onClose={() =>
          setNotice((previous) => ({ ...previous, open: false }))
        }
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={notice.severity}
          variant="filled"
          onClose={() =>
            setNotice((previous) => ({ ...previous, open: false }))
          }
        >
          {notice.message}
        </Alert>

      </Snackbar>

    </>

  );
};

export default Profile;

function convertToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
  });
}
