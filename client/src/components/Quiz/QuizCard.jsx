import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  LinearProgress,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";

const QuizCard = ({ questions, onFinish, submitting = false }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [previousSelections, setPreviousSelections] = useState([]);

  const theme = useTheme();
  const activeQuestion = questions[currentQuestion];
  const isLast = currentQuestion === questions.length - 1;

  const handleOptionClick = (index) => {
    if (submitting) return;
    setSelectedOption(index);
    setPreviousSelections((prev) => {
      const updated = [...prev];
      updated[currentQuestion] = index;
      return updated;
    });
  };

  const handleNextQuestion = () => {
    if (selectedOption === null || submitting) return;
    const updatedSelections = [...previousSelections];
    updatedSelections[currentQuestion] = selectedOption;
    setPreviousSelections(updatedSelections);

    if (!isLast) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedOption(updatedSelections[currentQuestion + 1] ?? null);
      return;
    }

    onFinish(updatedSelections);
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0 && !submitting) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedOption(previousSelections[currentQuestion - 1] ?? null);
    }
  };

  return (
    <Card sx={{ width: "100%", maxWidth: 740 }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 1.5 }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: theme.palette.primary.main,
            }}
          >
            Question {currentQuestion + 1} of {questions.length}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
          </Typography>

        </Stack>

        <LinearProgress
          variant="determinate"
          value={((currentQuestion + 1) / questions.length) * 100}
          sx={{
            height: 8,
            borderRadius: 999,
            mb: 3,
            bgcolor: theme.palette.background.alt,
            "& .MuiLinearProgress-bar": {
              borderRadius: 999,
              background: "linear-gradient(90deg, #7c5cfa, #38bdf8)",
            },
          }}
        />

        <Typography variant="h4" sx={{ mb: 3, lineHeight: 1.45 }}>
          {activeQuestion.question}
        </Typography>

        <Stack spacing={1.5}>
          {activeQuestion.options.map((choice, index) => {
            const isSelected = selectedOption === index;
            return (
              <Button
                key={index}
                variant="outlined"
                fullWidth
                disabled={submitting}
                onClick={() => handleOptionClick(index)}
                sx={{
                  justifyContent: "flex-start",
                  textAlign: "left",
                  py: 1.6,
                  px: 2,
                  borderRadius: 3,
                  borderWidth: isSelected ? 2 : 1,
                  borderColor: isSelected
                    ? theme.palette.primary.main
                    : theme.palette.divider,
                  bgcolor: isSelected
                    ? theme.palette.primary.light
                    : theme.palette.background.alt,
                  color: theme.palette.text.primary,
                  "&:hover": {
                    borderColor: theme.palette.primary.main,
                    bgcolor: theme.palette.primary.light,
                  },
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "8px",
                    display: "inline-grid",
                    placeItems: "center",
                    mr: 1.75,
                    flexShrink: 0,
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    bgcolor: isSelected
                      ? theme.palette.primary.main
                      : theme.palette.background.paper,
                    color: isSelected ? "#fff" : theme.palette.text.secondary,
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  {String.fromCharCode(65 + index)}
                </Box>

                <Typography variant="body1" sx={{ fontWeight: isSelected ? 600 : 500 }}>
                  {choice}
                </Typography>

              </Button>

            );
          })}
        </Stack>

        <Box
          sx={{
            mt: 3.5,
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Button
            variant="outlined"
            onClick={handlePreviousQuestion}
            disabled={currentQuestion === 0 || submitting}
          >
            Previous
          </Button>

          <Button
            variant="contained"
            onClick={handleNextQuestion}
            disabled={selectedOption === null || submitting}
            startIcon={
              submitting ? <CircularProgress size={18} color="inherit" /> : null
            }
            sx={{
              background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
              px: 3,
            }}
          >
            {submitting
              ? "Submitting..."
              : isLast
              ? "Finish Quiz"
              : "Next Question"}
          </Button>

        </Box>

      </CardContent>

    </Card>

  );
};

export default QuizCard;
