import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Snackbar,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import QuizCard from "../../components/Quiz/QuizCard";
import QuizRules from "../../components/Quiz/QuizRules";
import UserInfo from "../../components/Quiz/UserInfo";
import {
  fetchQuizQuestions,
  getUserDetails,
  submitQuiz,
} from "../../api/quizApi";
import { selectUserInfo, setUser } from "../../redux/UserSlice";

const EarnPoints = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const currentUser = useSelector(selectUserInfo);

  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState([]);
  const [correctAnswers, setCorrectAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const [points, setPoints] = useState(null);
  const [pointsLoading, setPointsLoading] = useState(true);
  const [balance, setBalance] = useState(0);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const showNotification = (message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const fetchUserDetails = useCallback(async () => {
    setPointsLoading(true);
    try {
      const response = await getUserDetails();
      const userData = response?.data ?? response;
      const nextPoints = userData?.points ?? 0;
      const nextBalance = Number(userData?.balance ?? 0);

      setPoints(nextPoints);
      setBalance(nextBalance);
      if (currentUser) {
        dispatch(
          setUser({ ...currentUser, points: nextPoints, balance: nextBalance })
        );
      }
    } catch {
      showNotification(
        "Unable to load your points and balance. Please refresh the page.",
        "error"
      );
    } finally {
      setPointsLoading(false);
    }
  }, [dispatch]); // eslint-disable-line react-hooks/exhaustive-deps

  const startQuiz = async () => {
    if (loading) return;
    setLoading(true);
    setSnackbarOpen(false);

    try {
      const fetchedQuestions = await fetchQuizQuestions();
      if (!Array.isArray(fetchedQuestions) || fetchedQuestions.length === 0) {
        throw new Error("The server returned no quiz questions.");
      }

      const validQuestions = fetchedQuestions.every(
        (question) =>
          question &&
          typeof question.question === "string" &&
          Array.isArray(question.options) &&
          question.options.length === 4
      );

      if (!validQuestions) {
        throw new Error("The quiz questions were in an invalid format.");
      }

      setQuestions(fetchedQuestions);
      setUserAnswers([]);
      setCorrectAnswers([]);
      setQuizStarted(true);
      setShowScore(false);
      setScore(0);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Could not load the quiz. Please try again.";
      showNotification(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const submitting = useRef(false);

  const handleQuizEnd = async (answers) => {
    if (submitting.current) return;
    submitting.current = true;
    setSubmittingQuiz(true);

    try {
      const result = await submitQuiz(answers);
      setScore(result.score);
      setUserAnswers(answers);
      setCorrectAnswers(result.correctAnswers || []);
      setShowScore(true);

      setPoints(result.points);
      setBalance(Number(result.balance ?? 0));
      if (currentUser) {
        dispatch(
          setUser({
            ...currentUser,
            points: result.points,
            balance: Number(result.balance ?? 0),
          })
        );
      }

      showNotification(
        `You earned ${result.score} point${
          result.score === 1 ? "" : "s"
        } and $${result.score * 100}!`
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Your answers were not saved. Press Finish Quiz again.",
        "error"
      );
    } finally {
      submitting.current = false;
      setSubmittingQuiz(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handlePlayAgain = () => {
    setQuizStarted(false);
    setScore(0);
    setShowScore(false);
    setQuestions([]);
    setUserAnswers([]);
    setCorrectAnswers([]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {!quizStarted ? (
        <Box>
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="h2"
              sx={{ fontSize: { xs: "1.5rem", sm: "1.85rem" } }}
            >
              Market Knowledge Quiz
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sharpen your investing fundamentals and earn virtual trading cash
            </Typography>
          </Box>

          <Grid container spacing={2.5} alignItems="stretch">
            <Grid item xs={12} md={7}>
              <Card sx={{ height: "100%" }}>
                <CardContent
                  sx={{
                    p: 3,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <QuizRules />

                  <Box sx={{ mt: 2 }}>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={startQuiz}
                      disabled={loading}
                      startIcon={
                        loading ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <AutoAwesomeRoundedIcon />
                        )
                      }
                      sx={{
                        background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
                        px: 3.5,
                        py: 1.4,
                        boxShadow: "0 10px 26px rgba(124, 92, 250, 0.35)",
                      }}
                    >
                      {loading ? "Preparing Quiz..." : "Start AI Quiz"}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={5}>
              <UserInfo
                points={points}
                balance={balance}
                pointsLoading={pointsLoading}
              />
            </Grid>
          </Grid>
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
            py: 1,
          }}
        >
          {showScore ? (
            <Card sx={{ width: "100%", maxWidth: 740 }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                <Box sx={{ textAlign: "center", mb: 3 }}>
                  <Chip
                    label={`+$${score * 100} Virtual Cash Earned`}
                    color="success"
                    sx={{ mb: 1.5, fontWeight: 700 }}
                  />
                  <Typography variant="h2" sx={{ fontWeight: 800, mb: 0.5 }}>
                    You scored {score} / {questions.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Review your answers below or start another AI quiz round.
                  </Typography>
                </Box>

                {correctAnswers.length > 0 && (
                  <Stack spacing={1.5} sx={{ mb: 3 }}>
                    {questions.map((q, idx) => {
                      const picked = userAnswers[idx];
                      const correct = correctAnswers[idx];
                      const isRight = picked === correct;
                      return (
                        <Box
                          key={idx}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            bgcolor: theme.palette.background.alt,
                            border: `1px solid ${
                              isRight
                                ? "rgba(16, 185, 129, 0.35)"
                                : "rgba(244, 63, 94, 0.35)"
                            }`,
                          }}
                        >
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="flex-start"
                          >
                            {isRight ? (
                              <CheckCircleRoundedIcon
                                color="success"
                                fontSize="small"
                                sx={{ mt: 0.25 }}
                              />
                            ) : (
                              <CancelRoundedIcon
                                color="error"
                                fontSize="small"
                                sx={{ mt: 0.25 }}
                              />
                            )}
                            <Box>
                              <Typography variant="body1" fontWeight={600}>
                                {idx + 1}. {q.question}
                              </Typography>
                              <Typography
                                variant="body2"
                                color={isRight ? "success.main" : "error.main"}
                                sx={{ mt: 0.5 }}
                              >
                                Your answer: {q.options[picked] ?? "None"}
                              </Typography>
                              {!isRight && (
                                <Typography
                                  variant="body2"
                                  color="success.main"
                                >
                                  Correct answer: {q.options[correct]}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                )}

                <Stack direction="row" justifyContent="center" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<ReplayRoundedIcon />}
                    onClick={handlePlayAgain}
                    sx={{
                      background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
                      px: 3,
                    }}
                  >
                    Play Another Round
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <QuizCard
              questions={questions}
              onFinish={handleQuizEnd}
              submitting={submittingQuiz}
            />
          )}
        </Box>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={snackbarSeverity === "error" ? 6000 : 3500}
        onClose={(_, reason) => {
          if (reason !== "clickaway") setSnackbarOpen(false);
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </motion.div>
  );
};

export default EarnPoints;
