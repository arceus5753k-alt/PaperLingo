import React from "react";
import { Box, List, ListItem, ListItemIcon, ListItemText, Typography, useTheme } from "@mui/material";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";

const RULES = [
  "5 AI-generated finance & trading questions per round",
  "No timer — take your time and think through each scenario",
  "Earn 1 point and $100 virtual cash for every correct answer",
  "Review the correct answers immediately after finishing",
];

const QuizRules = () => {
  const theme = useTheme();

  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="h4" sx={{ mb: 1.5 }}>
        How the Quiz Works
      </Typography>

      <List disablePadding>
        {RULES.map((rule) => (
          <ListItem key={rule} disableGutters sx={{ py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 32, color: theme.palette.primary.main }}>
              <CheckCircleOutlineRoundedIcon fontSize="small" />
            </ListItemIcon>

            <ListItemText
              primary={rule}
              primaryTypographyProps={{ variant: "body1", color: "text.secondary" }}
            />

          </ListItem>

        ))}
      </List>

    </Box>

  );
};

export default QuizRules;
