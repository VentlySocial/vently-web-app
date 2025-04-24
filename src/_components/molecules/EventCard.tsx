import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import React, { useState } from "react";

//TODO: move this to models eventually when we are building out backend
export interface Event {
  id: number;
  title: string;
  //TODO: add findout how quill stores rich text and change description value
  description: string;
  image: string | null;
  //TODO: talk with gargi about addresses stored, pretty sure we had problem before with street addresses vs names
  address: string;
  startDate: Date;
  endDate: Date;
  timezone: string;
  capacity: number;
  registered: number;
  pageViews: number;
  active: boolean;
}

interface EventCardProps {
  event: Event;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const textColor = event.active ? "white" : "text.secondary";
  const [isLive, setIsLive] = useState(false);
  
  // Function to get current date in the event's timezone
  const getCurrentDateInTimezone = (timezone: string) => {
    const now = new Date();
    
    // Get formatted parts in the specified timezone
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false
    });
    
    // Parse the formatted string back to a local date
    const parts = formatter.formatToParts(now);
    const dateObj: {[key: string]: number} = {};
    
    parts.forEach(part => {
      if (part.type !== 'literal') {
        dateObj[part.type] = parseInt(part.value);
      }
    });
    
    // Adjust month (0-indexed in Date constructor)
    if (dateObj.month) dateObj.month--;
    
    return new Date(
      dateObj.year,
      dateObj.month,
      dateObj.day,
      dateObj.hour,
      dateObj.minute,
      dateObj.second
    );
  };
  
  // Check if event is live using timezone-aware date
  React.useEffect(() => {
    const currentTimeInEventTimezone = getCurrentDateInTimezone(event.timezone);
    
    if (event.active && 
        event.startDate < currentTimeInEventTimezone && 
        event.endDate > currentTimeInEventTimezone) {
      setIsLive(true);
    }
  }, [event]);

  return (
    <Card
      sx={{
        bgcolor: "#1f2a3d",
        height: "714px",
        width: "476px",
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Stack spacing={4}>
          <Stack spacing={6}>
            {event.image ? (
              <CardMedia
                component="img"
                height="328"
                //TODO: fetch image from backend
                image={event.image}
                alt={event.title}
                sx={{ borderRadius: event.id === 1 ? "80px" : 0 }}
              />
            ) : (
              <Box
                height="327px"
                bgcolor="#2f3b52"
                borderRadius={1}
                border="1px solid rgba(255, 255, 255, 0.12)"
              />
            )}

            {isLive && (
              <Chip
                label="Live"
                color="success"
                size="small"
                sx={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  bgcolor: "#388e3c",
                }}
              />
            )}

            <Stack spacing={2}>
              <Typography variant="h4" color={textColor} sx={{ mt: -1 }}>
                {event.title}
              </Typography>

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="flex-end"
              >
                <Box width="218px">
                  <Typography
                    variant="body1"
                    color={textColor}
                    sx={{ whiteSpace: "pre-line" }}
                  >
                    {event.address}
                  </Typography>
                </Box>

                <Stack spacing={2} alignItems="flex-start">
                  <Stack direction="row" spacing={2} alignItems="center">
                    <AccessTimeIcon
                      color={event.active ? "inherit" : "disabled"}
                    />
                    <Typography variant="body1" color={textColor}>
                      {event.startDate.toLocaleTimeString()} - {event.endDate.toLocaleTimeString()}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    width="100%"
                  >
                    <CalendarTodayIcon
                      fontSize="small"
                      color={event.active ? "inherit" : "disabled"}
                    />
                    <Typography variant="body1" color={textColor}>
                      {event.startDate.toLocaleDateString()}
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            </Stack>
          </Stack>

          <Divider sx={{ bgcolor: "#353c48" }} />

          <Stack spacing={2} py={2}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="h6" fontWeight="medium" color={textColor}>
                {event.registered} Guests
              </Typography>

              {!isLive && (
                <Typography variant="body1" color="text.secondary">
                  {event.registered} checked in
                </Typography>
              )}
            </Box>

            <LinearProgress
              variant="determinate"
              value={event.registered / event.capacity * 100}
              sx={{
                height: 4,
                bgcolor: event.active
                  ? "rgba(200, 165, 232, 0.2)"
                  : "rgba(255, 255, 255, 0.12)",
                "& .MuiLinearProgress-bar": {
                  bgcolor: event.active
                    ? "#c8a5e8"
                    : "rgba(255, 255, 255, 0.12)",
                },
              }}
            />

            <Stack direction="row" spacing={1.5} alignItems="center">
              <FiberManualRecordIcon
                sx={{
                  width: 11,
                  height: 11,
                  color: "#5b4d68",
                }}
              />
              <Typography
                variant="body2"
                color={event.active ? "white" : "text.disabled"}
              >
                {event.capacity - event.registered} remaining
              </Typography>
            </Stack>
          </Stack>

          <Box pt={4} borderTop={1} borderColor="#353c48">
            <Stack>
              <Typography
                variant="caption"
                color="text.secondary"
                letterSpacing="1px"
                sx={{ lineHeight: "31.9px" }}
              >
                PAGE VIEWS
              </Typography>
              <Typography variant="h5" color={textColor} fontWeight="normal">
                {event.pageViews}
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default EventCard;
