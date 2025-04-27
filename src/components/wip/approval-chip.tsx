import { Box, Chip, Stack } from "@mui/material";
import React, { useState } from "react";

interface Option {
  id: string;
  label: string;
  color: string;
}

const ApprovalSelector = () => {
  const [selectedOption, setSelectedOption] = useState<string>("require");

  const options: Option[] = [
    { id: "require", label: "Require Approval", color: "#894ac9" },
    { id: "none", label: "No Approval", color: "rgba(255, 255, 255, 0.16)" },
  ];

  const handleSelect = (optionId: string) => {
    setSelectedOption(optionId);
  };

  return (
    <Box
      sx={{
        position: "relative",
        width: 153,
        height: 96,
      }}
    >
      <Box
        sx={{
          width: "100%",
          height: "100%",
          borderRadius: "5px",
          border: "1px dashed #9747ff",
          padding: 2,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Stack spacing={2}>
          {options.map((option) => (
            <Chip
              key={option.id}
              label={option.label}
              onClick={() => handleSelect(option.id)}
              sx={{
                backgroundColor: option.color,
                color: "#fff",
                borderRadius: "100px",
                height: 24,
                "& .MuiChip-label": {
                  px: 1.5,
                  py: 0,
                  fontSize: 13,
                  fontFamily: "Roboto, Helvetica",
                  fontWeight: 400,
                  letterSpacing: "0.16px",
                  lineHeight: "18px",
                },
              }}
            />
          ))}
        </Stack>
      </Box>
    </Box>
  );
};

export default ApprovalSelector;
