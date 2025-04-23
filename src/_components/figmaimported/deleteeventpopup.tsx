import { Box, Button, Paper, Typography } from "@mui/material";
import React from "react";

const DeleteEventPopUp = () => {
  // SVG for the triangle pointer at the top
  const trianglePointer = `data:image/svg+xml,%3Csvg width='22' height='20' viewBox='0 0 22 20' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 0L21.3923 20H0.607696L11 0Z' fill='%231F2A3D'/%3E%3C/svg%3E`;

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        width: 299,
        bgcolor: "#1f2a3d",
        borderRadius: 1,
        border: "1px solid rgba(255, 255, 255, 0.12)",
      }}
    >
      {/* Triangle pointer at the top */}
      <Box
        component="img"
        src={trianglePointer}
        alt="Pointer"
        sx={{
          position: "absolute",
          width: 22,
          height: 20,
          top: -15,
          right: 24,
          transform: "rotate(180deg)",
        }}
      />

      {/* Content container */}
      <Box sx={{ p: 2 }}>
        {/* Title */}
        <Typography variant="body1" color="white" sx={{ mb: 1 }}>
          Delete Event
        </Typography>

        {/* Description */}
        <Typography
          variant="body2"
          color="rgba(255, 255, 255, 0.7)"
          sx={{ mb: 3 }}
        >
          This will delete the event and all its associated data
        </Typography>
      </Box>

      {/* Button container */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", p: 2, pt: 0 }}>
        <Button
          variant="outlined"
          sx={{
            color: "#e57373",
            borderColor: "#e57373",
            "&:hover": {
              borderColor: "#e57373",
              backgroundColor: "rgba(229, 115, 115, 0.04)",
            },
          }}
        >
          Delete
        </Button>
      </Box>
    </Paper>
  );
};

export default DeleteEventPopUp;
