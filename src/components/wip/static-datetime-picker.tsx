import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DateRangeIcon from "@mui/icons-material/DateRange";
import {
  Box,
  Button,
  IconButton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import React, { useState } from "react";

const StaticDateTime = () => {
  // State for selected date and time
  const [selectedDate, setSelectedDate] = useState("Dec 1");
  const [selectedTime, setSelectedTime] = useState("02:00");
  const [timeFormat, setTimeFormat] = useState("PM");
  const [activeTab, setActiveTab] = useState("date");

  // Calendar data
  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];

  // Calendar days data with their states
  const calendarDays = [
    // First row (partial)
    { day: 1, disabled: false, selected: true },
    { day: 2, disabled: false, selected: false },
    // Second row
    { day: 3, disabled: true, selected: false },
    { day: 4, disabled: false, selected: false },
    { day: 5, disabled: false, selected: false, outlined: true },
    { day: 6, disabled: false, selected: false },
    { day: 7, disabled: false, selected: false },
    { day: 8, disabled: false, selected: false },
    { day: 9, disabled: false, selected: false },
    // Third row
    { day: 10, disabled: true, selected: false },
    { day: 11, disabled: false, selected: false },
    { day: 12, disabled: false, selected: false },
    { day: 13, disabled: false, selected: false },
    { day: 14, disabled: false, selected: false, highlighted: true },
    { day: 15, disabled: false, selected: false },
    { day: 16, disabled: false, selected: false },
    // Fourth row
    { day: 17, disabled: true, selected: false },
    { day: 18, disabled: false, selected: false },
    { day: 19, disabled: false, selected: false },
    { day: 20, disabled: false, selected: false },
    { day: 21, disabled: false, selected: false },
    { day: 22, disabled: false, selected: false },
    { day: 23, disabled: false, selected: false },
    // Fifth row
    { day: 24, disabled: true, selected: false },
    { day: 25, disabled: false, selected: false },
    { day: 26, disabled: false, selected: false },
    { day: 27, disabled: false, selected: false },
    { day: 28, disabled: false, selected: false },
    { day: 29, disabled: false, selected: false },
    { day: 30, disabled: false, selected: false },
    // Sixth row (partial)
    { day: 31, disabled: true, selected: false },
  ];

  // Group calendar days into weeks for rendering
  const weeks = [];
  let currentWeek = [];

  // First week might need empty slots at the beginning
  // For this example, we'll assume Dec 1 is on a Friday (position 5)
  for (let i = 0; i < 5; i++) {
    currentWeek.push(null);
  }

  calendarDays.forEach((day, index) => {
    currentWeek.push(day);

    // Start a new week after Saturday (position 6)
    if (currentWeek.length === 7) {
      weeks.push([...currentWeek]);
      currentWeek = [];
    }
  });

  // Add the last week if it's not complete
  if (currentWeek.length > 0) {
    weeks.push([...currentWeek]);
  }

  const handleTimeFormatChange = (event, newFormat) => {
    if (newFormat !== null) {
      setTimeFormat(newFormat);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <Box
      sx={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#111928",
        width: "100%",
        minWidth: 320,
        maxWidth: 375,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
        }}
      >
        <Box
          component="header"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "15px 24px",
            width: "100%",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
            <Typography
              variant="overline"
              sx={{
                flex: 1,
                color: "rgba(255, 255, 255, 0.7)",
              }}
            >
              SELECT DATE &amp; TIME
            </Typography>
          </Box>

          <Typography
            variant="subtitle1"
            sx={{
              color: "rgba(255, 255, 255, 0.7)",
            }}
          >
            2023
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
            <Typography
              variant="h4"
              sx={{
                flex: 1,
                color: "white",
              }}
            >
              {selectedDate}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Typography
                variant="h3"
                sx={{
                  color: "rgba(255, 255, 255, 0.7)",
                  textAlign: "right",
                  whiteSpace: "nowrap",
                }}
              >
                {selectedTime}
              </Typography>

              <Stack direction="column" spacing={0} sx={{ pl: 3 }}>
                <ToggleButtonGroup
                  value={timeFormat}
                  exclusive
                  onChange={handleTimeFormatChange}
                  orientation="vertical"
                  sx={{ height: "100%" }}
                >
                  <ToggleButton
                    value="AM"
                    sx={{
                      border: "none",
                      padding: "4px 5px",
                      color:
                        timeFormat === "AM"
                          ? "white"
                          : "rgba(255, 255, 255, 0.7)",
                      "&.Mui-selected": { bgcolor: "transparent" },
                    }}
                  >
                    AM
                  </ToggleButton>
                  <ToggleButton
                    value="PM"
                    sx={{
                      border: "none",
                      padding: "4px 5px",
                      color:
                        timeFormat === "PM"
                          ? "white"
                          : "rgba(255, 255, 255, 0.7)",
                      "&.Mui-selected": { bgcolor: "transparent" },
                    }}
                  >
                    PM
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            width: "100%",
            borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <IconButton
              onClick={() => handleTabChange("date")}
              sx={{
                padding: "9px 16px",
                color:
                  activeTab === "date" ? "#894ac9" : "rgba(255, 255, 255, 0.7)",
              }}
            >
              <DateRangeIcon />
            </IconButton>
            {activeTab === "date" && (
              <Box
                sx={{
                  position: "absolute",
                  width: "160px",
                  height: "2px",
                  bottom: 0,
                  bgcolor: "#894ac9",
                }}
              />
            )}
          </Box>

          <Box
            sx={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconButton
              onClick={() => handleTabChange("time")}
              sx={{
                padding: "9px 16px",
                color:
                  activeTab === "time" ? "#894ac9" : "rgba(255, 255, 255, 0.7)",
              }}
            >
              <AccessTimeIcon />
            </IconButton>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            minWidth: "320px",
            maxWidth: "375px",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              padding: "16px 24px 8px 24px",
            }}
          >
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}
            >
              <Typography
                sx={{
                  fontWeight: 500,
                  color: "white",
                  whiteSpace: "nowrap",
                }}
              >
                December
              </Typography>

              <Typography
                sx={{
                  fontWeight: 500,
                  color: "white",
                  whiteSpace: "nowrap",
                }}
              >
                2023
              </Typography>

              <IconButton
                size="small"
                sx={{
                  padding: "5px",
                  borderRadius: "100px",
                }}
              >
                <ArrowDropDownIcon sx={{ color: "white" }} />
              </IconButton>
            </Box>

            <Box sx={{ display: "flex", gap: 6, height: "33px" }}>
              <IconButton
                size="small"
                sx={{
                  padding: "5px",
                  borderRadius: "100px",
                }}
              >
                <ChevronLeftIcon sx={{ color: "white" }} />
              </IconButton>

              <IconButton
                size="small"
                sx={{
                  padding: "5px",
                  borderRadius: "100px",
                }}
              >
                <ChevronRightIcon sx={{ color: "white" }} />
              </IconButton>
            </Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              width: "100%",
              justifyContent: "center",
              gap: 0.5,
            }}
          >
            {weekDays.map((day, index) => (
              <Box
                key={index}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "100px",
                  overflow: "hidden",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    width: "36px",
                    height: "36px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "rgba(255, 255, 255, 0.7)",
                  }}
                >
                  {day}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              height: "264px",
              width: "100%",
              gap: 0.5,
              pt: 3,
            }}
          >
            {/* First row - partial week */}
            <Box
              sx={{
                display: "flex",
                width: "100%",
                justifyContent: "flex-end",
                gap: 0.5,
                px: 7,
              }}
            >
              {calendarDays.slice(0, 2).map((day, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "100px",
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      width: "36px",
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: day.disabled
                        ? "rgba(255, 255, 255, 0.38)"
                        : "white",
                    }}
                  >
                    {day.day}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Second row */}
            <Box
              sx={{
                display: "flex",
                width: "100%",
                justifyContent: "center",
                gap: 0.5,
              }}
            >
              {calendarDays.slice(2, 9).map((day, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "100px",
                    overflow: "hidden",
                    cursor: "pointer",
                    border: day.outlined
                      ? "1px solid rgba(255, 255, 255, 0.56)"
                      : "none",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      width: "36px",
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: day.disabled
                        ? "rgba(255, 255, 255, 0.38)"
                        : "white",
                    }}
                  >
                    {day.day}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Third row */}
            <Box
              sx={{
                display: "flex",
                width: "100%",
                justifyContent: "center",
                gap: 0.5,
              }}
            >
              {calendarDays.slice(9, 16).map((day, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "100px",
                    overflow: "hidden",
                    cursor: "pointer",
                    bgcolor: day.highlighted ? "#894ac9" : "transparent",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      width: "36px",
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: day.disabled
                        ? "rgba(255, 255, 255, 0.38)"
                        : day.highlighted
                          ? "rgba(255, 255, 255, 0.87)"
                          : "white",
                    }}
                  >
                    {day.day}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Fourth row */}
            <Box
              sx={{
                display: "flex",
                width: "100%",
                justifyContent: "center",
                gap: 0.5,
              }}
            >
              {calendarDays.slice(16, 23).map((day, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "100px",
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      width: "36px",
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: day.disabled
                        ? "rgba(255, 255, 255, 0.38)"
                        : "white",
                    }}
                  >
                    {day.day}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Fifth row */}
            <Box
              sx={{
                display: "flex",
                width: "100%",
                justifyContent: "center",
                gap: 0.5,
              }}
            >
              {calendarDays.slice(23, 30).map((day, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "100px",
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      width: "36px",
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: day.disabled
                        ? "rgba(255, 255, 255, 0.38)"
                        : "white",
                    }}
                  >
                    {day.day}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Sixth row - partial week */}
            <Box
              sx={{
                display: "flex",
                width: "100%",
                gap: 0.5,
                px: 7,
              }}
            >
              {calendarDays.slice(30).map((day, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "100px",
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      width: "36px",
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: day.disabled
                        ? "rgba(255, 255, 255, 0.38)"
                        : "white",
                    }}
                  >
                    {day.day}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box
            component="footer"
            sx={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              gap: 2,
              padding: 2,
              width: "100%",
            }}
          >
            <Button
              sx={{
                color: "#894ac9",
                padding: "6px 8px",
                textTransform: "none",
                fontWeight: 500,
              }}
            >
              Cancel
            </Button>

            <Button
              sx={{
                color: "#894ac9",
                padding: "6px 8px",
                textTransform: "none",
                fontWeight: 500,
              }}
            >
              Ok
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StaticDateTime;
