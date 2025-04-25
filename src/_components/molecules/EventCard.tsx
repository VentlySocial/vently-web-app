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
import ProgressBar from "../atoms/ProgressBar";
import { wrap } from "module";

//TODO: move this to models eventually when we are building out backend
export interface Event {
  id: number;
  title: string;
  //TODO: add findout how quill stores rich text and change description value
  description: string;
  image: string | null;
  //TODO: talk with gargi about addresses stored, pretty sure we had problem before with street addresses vs names
  streetAddress: string;
  city: string;
  state: string;
  zip: string;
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
  const textColor = (event.active && event.endDate >= new Date()) ? "white" : "text.secondary";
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

  const MonthDayFormatter = (date: Date) => {
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric'
    });
    const splitDate = formattedDate.split(" ");
    if (splitDate[1] === "1" || splitDate[1] === "21" || splitDate[1] === "31") {
      return formattedDate + "st";
    } else if (splitDate[1] === "2" || splitDate[1] === "22") {
      return formattedDate + "nd";
    } else if (splitDate[1] === "3" || splitDate[1] === "23") {
      return formattedDate + "rd";
    }
    return formattedDate + 'th';
  }
  
  // Check if event is live using timezone-aware date
  React.useEffect(() => {
    const currentTimeInEventTimezone = getCurrentDateInTimezone(event.timezone);
    
    if (event.active &&
        event.startDate <= currentTimeInEventTimezone &&
        event.endDate >= currentTimeInEventTimezone) {
      setIsLive(true);
    }
  }, [event]);

  return (
    <Card
      sx={{
        bgcolor: "#1f2a3d",
        height: "auto",
        width: "100%",
        maxWidth: "476px",
        position: "relative",
        border: "1px solid red",
      }}
    >
      <CardContent>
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
                  top: "0px",
                  right: "48px",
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
                    sx={{ 
                      whiteSpace: "pre-line",
                      overflow: "wrap",
                    }}
                  >
                    {event.streetAddress}, {event.city}, {event.state} {event.zip}
                  </Typography>
                </Box>

                <Stack spacing={2} alignItems="flex-start">
                  <Stack direction="row" spacing={2} alignItems="center">
                    <AccessTimeIcon
                      color={event.active ? "inherit" : "disabled"}
                    />
                    <Typography variant="body2" color={textColor}>
                      {event.startDate.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})} - {event.endDate.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})}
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
                    <Typography variant="body2" color={textColor}>
                      {MonthDayFormatter(event.startDate)}
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            </Stack>
          </Stack>

          <Divider sx={{ bgcolor: "#353c48" }} />

          <ProgressBar maxCapacity={event.capacity} progress={event.registered} unit="Guests" progressText="checked in" maxCapacityText="remaining" color={textColor} />

          <Divider sx={{ bgcolor: "#353c48" }} />
          
          <Box pt={4}>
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
