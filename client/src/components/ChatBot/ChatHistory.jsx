import React from "react";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material";
import ReactMarkdown from "react-markdown";

const ChatHistory = ({ chatHistory }) => {
  const theme = useTheme();

  return (
    <>
      {chatHistory.map((message, index) => {
        const isUser = message.type === "user";
        return (
          <Box
            key={index}
            sx={{
              background: isUser
                ? "linear-gradient(135deg, #7c5cfa, #5b3df5)"
                : theme.palette.mode === "dark"
                ? "rgba(255,255,255,0.06)"
                : theme.palette.background.alt,
              border: isUser ? "none" : `1px solid ${theme.palette.divider}`,
              px: 1.75,
              py: 1.25,
              borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              mb: 1.25,
              width: "fit-content",
              maxWidth: "86%",
              fontSize: "0.88rem",
              lineHeight: 1.55,
              "& p": { m: 0, "& + p": { mt: 0.75 } },
              "& ul, & ol": { m: 0, pl: 2.25, mt: 0.5 },
              "& code": {
                px: 0.6,
                py: 0.15,
                borderRadius: 1,
                bgcolor: isUser ? "rgba(255,255,255,0.18)" : "rgba(124,92,250,0.15)",
                fontSize: "0.82em",
              },
              overflowWrap: "anywhere",
              alignSelf: isUser ? "flex-end" : "flex-start",
              color: isUser ? "#fff" : theme.palette.text.primary,
            }}
          >
            <ReactMarkdown>{message.message}</ReactMarkdown>

          </Box>

        );
      })}
    </>

  );
};

export default ChatHistory;
