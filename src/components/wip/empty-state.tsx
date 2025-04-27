import AddIcon from "@mui/icons-material/Add";
import CalendarIcon from "@mui/icons-material/CalendarToday";
import { Box, Button, Stack, Typography } from "@mui/material";
import React from "react";

type EmptyStateProps = {};

const EmptyState: React.FC<EmptyStateProps> = () => {
  return (
    <Stack
      direction="column"
      alignItems="center"
      justifyContent="center"
      spacing={4}
      sx={{
        width: "100%",
        height: "100%",
        bgcolor: "black",
        padding: 3,
      }}
    >
      <Box
        sx={{
          width: 157,
          height: 157,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <CalendarIcon
          sx={{ width: "100%", height: "100%", color: "#9e9e9e" }}
        />
      </Box>

      <Typography
        variant="h3"
        sx={{
          color: "rgba(255, 255, 255, 0.7)",
          textAlign: "center",
        }}
      >
        Create your first event
      </Typography>

      <Button
        variant="contained"
        startIcon={<AddIcon />}
        sx={{
          bgcolor: "#e0e0e0",
          color: "black",
          borderRadius: 1,
          "&:hover": {
            bgcolor: "#d5d5d5",
          },
          textTransform: "none",
          padding: "6px 16px",
        }}
      >
        Create Event
      </Button>
    </Stack>
  );
};

export default EmptyState;
