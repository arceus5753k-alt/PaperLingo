import React, { useState, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import {
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ChatHistory from "./ChatHistory";
import apiClient from "../../services/apiClient";

const QUICK_PROMPTS = [
  "What is a limit order?",
  "How does diversification reduce risk?",
  "Explain P/E ratio simply",
];

const ChatBot = ({ onClose }) => {
  const theme = useTheme();
  const [userInput, setUserInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  const sendMessage = async (overrideMessage) => {
    const message = (overrideMessage ?? userInput).trim();
    if (!message || isLoading) return;

    const historySnapshot = chatHistory.slice(-6);
    setIsLoading(true);
    setChatHistory((prev) => [...prev, { type: "user", message }]);
    if (!overrideMessage) setUserInput("");

    try {
      const response = await apiClient.post("/chat", {
        message,
        history: historySnapshot,
      });

      const generatedContent = response.data?.response;
      if (!generatedContent) {
        throw new Error("Empty response received from chatbot.");
      }

      setChatHistory((prev) => [
        ...prev,
        { type: "bot", message: generatedContent },
      ]);
    } catch (error) {
      setChatHistory((prev) => [
        ...prev,
        {
          type: "bot",
          message:
            error.response?.data?.message ||
            "Sorry, I couldn't generate a response right now.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isLoading]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: theme.palette.background.paper,
        borderRadius: "20px",
        border: `1px solid ${theme.palette.divider}`,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, rgba(124,92,250,0.18), rgba(56,189,248,0.08))",
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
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
            <AutoAwesomeRoundedIcon sx={{ fontSize: 18 }} />

          </Box>

          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", lineHeight: 1.2 }}>
              PaperLingo AI
            </Typography>

            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              Instant trading &amp; finance tutor
            </Typography>

          </Box>

        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          {chatHistory.length > 0 && (
            <Tooltip title="Clear chat">
              <IconButton
                size="small"
                onClick={() => setChatHistory([])}
                disabled={isLoading}
                aria-label="Clear chat"
              >
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>

            </Tooltip>

          )}
          {onClose && (
            <Tooltip title="Close">
              <IconButton size="small" onClick={onClose} aria-label="Close chat">
                <CloseRoundedIcon fontSize="small" />
              </IconButton>

            </Tooltip>

          )}
        </Box>

      </Box>

      <Stack
        sx={{
          flexGrow: 1,
          p: 2,
          overflowY: "auto",
        }}
      >
        {chatHistory.length === 0 ? (
          <Box sx={{ my: "auto", textAlign: "center", px: 1 }}>
            <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
              How can I help you learn today?
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2, fontSize: "0.84rem" }}
            >
              Ask about stocks, chart patterns, risk management, or orders.
            </Typography>

            <Stack spacing={1} alignItems="center">
              {QUICK_PROMPTS.map((prompt) => (
                <Chip
                  key={prompt}
                  label={prompt}
                  onClick={() => sendMessage(prompt)}
                  clickable
                  variant="outlined"
                  sx={{
                    borderColor: `${theme.palette.primary.main}55`,
                    color: theme.palette.text.primary,
                    fontWeight: 500,
                    "&:hover": {
                      bgcolor: theme.palette.primary.light,
                      borderColor: theme.palette.primary.main,
                    },
                  }}
                />

              ))}
            </Stack>

          </Box>

        ) : (
          <ChatHistory chatHistory={chatHistory} />

        )}

        {isLoading && (
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1.25,
              bgcolor:
                theme.palette.mode === "dark"
                  ? "rgba(255,255,255,0.06)"
                  : theme.palette.background.alt,
              border: `1px solid ${theme.palette.divider}`,
              px: 1.75,
              py: 1,
              borderRadius: "16px 16px 16px 4px",
              alignSelf: "flex-start",
            }}
          >
            <CircularProgress size={16} />

            <Typography variant="caption" color="text.secondary">
              Thinking...
            </Typography>

          </Box>

        )}

        <div ref={chatEndRef} />

      </Stack>

      <Divider />

      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{ p: 1.5, bgcolor: theme.palette.background.paper }}
      >
        <TextField
          fullWidth
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          autoComplete="off"
          inputProps={{ maxLength: 1000 }}
          variant="outlined"
          placeholder="Ask about stocks, RSI, orders..."
          size="small"
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "12px",
            },
          }}
        />

        <IconButton
          onClick={() => sendMessage()}
          disabled={isLoading || !userInput.trim()}
          aria-label="Send message"
          sx={{
            width: 40,
            height: 40,
            background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
            color: "#fff",
            "&.Mui-disabled": {
              bgcolor: theme.palette.action.disabledBackground,
              background: "none",
              color: theme.palette.action.disabled,
            },
          }}
        >
          <SendRoundedIcon fontSize="small" />
        </IconButton>

      </Stack>

    </Box>

  );
};

export default ChatBot;
