import React, { Suspense, lazy, useMemo } from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";
import { Box, CircularProgress, CssBaseline, ThemeProvider } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { themeSettings } from "./Theme";
import { useSelector } from "react-redux";

const LandingPage = lazy(() => import("./pages/LandingPage/LandingPage"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const SignIn = lazy(() => import("./pages/Authentication/SignIn"));
const SignUp = lazy(() => import("./pages/Authentication/SignUp"));
const ForgotPassword = lazy(() => import("./pages/Authentication/ForgotPassword"));
const VerifyOTP = lazy(() => import("./pages/Authentication/VerifyOTP"));
const Home = lazy(() => import("./pages/Home/Home"));
const Portfolio = lazy(() => import("./pages/Portfolio/Portfolio"));
const TransactionHistory = lazy(() => import("./pages/Transaction/Transaction"));
const EarnPoints = lazy(() => import("./pages/EarnPoints/EarnPoints"));
const BuySellNew = lazy(() => import("./pages/Trade/BuySellNew"));
const Profile = lazy(() => import("./pages/Profile/Profile"));

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");
    return token ? children : <Navigate to="/signin" replace />;
}

function PageLoader() {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "background.default",
            }}
        >
            <CircularProgress size={34} />

        </Box>

    );
}

function App() {
    const mode = useSelector((state) => state.global.mode);
    const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);

    return (
        <Router>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        <Route path="/signin" element={<SignIn />} />

                        <Route path="/signup" element={<SignUp />} />

                        <Route path="/verify-otp" element={<VerifyOTP />} />

                        <Route path="/forgot-password" element={<ForgotPassword />} />

                        <Route path="/confirmpassword/:id/:token" element={<Navigate to="/forgot-password" replace />} />

                        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>

                            <Route index element={<Navigate to="home" replace />} />

                            <Route path="home" element={<Home />} />

                            <Route path="portfolio" element={<Portfolio />} />

                            <Route path="transaction-history" element={<TransactionHistory />} />

                            <Route path="earn-points" element={<EarnPoints />} />

                            <Route path="trade" element={<BuySellNew />} />

                        </Route>

                        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

                        <Route path="/" element={<LandingPage />} />

                        <Route path="*" element={<Navigate to="/" replace />} />

                    </Routes>

                </Suspense>

            </ThemeProvider>

        </Router>

    );
}

export default App;