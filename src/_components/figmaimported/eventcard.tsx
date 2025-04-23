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
import React from "react";

export interface Event {
  id: number;
  title: string;
  image: string | null;
  address: string;
  time: string;
  date: string;
  guests: number;
  remaining: string;
  pageViews: number | string;
  isLive?: boolean;
  active: boolean;
  progress: number;
  checkedIn?: number;
  isTemplate?: boolean;
}

const events: Event[] = [
  {
    id: 1,
    title: "Brunch",
    image: "url(/image-3.png)",
    address: "1015 Folsom,\nSan Francisco, CA 94103",
    time: "10:00 PM - 1:00PM",
    date: "March 28th",
    guests: 120,
    remaining: "300 spots remaining",
    pageViews: 249,
    isLive: true,
    active: true,
    progress: 30,
  },
  {
    id: 2,
    title: "Cocktail Party",
    image: "/image-2.png",
    address: "1015 Folsom,\nSan Francisco, CA 94103",
    time: "10:00 PM - 1:00PM",
    date: "March 28th",
    guests: 120,
    remaining: "300 tickets left",
    pageViews: 249,
    checkedIn: 100,
    active: false,
    progress: 30,
  },
  {
    id: 3,
    title: "Cocktail Party",
    image: "/image.png",
    address: "1015 Folsom,\nSan Francisco, CA 94103",
    time: "10:00 PM - 1:00PM",
    date: "March 28th",
    guests: 120,
    remaining: "300 tickets remaining",
    pageViews: 249,
    active: true,
    progress: 30,
  },
  {
    id: 4,
    title: "Some Party",
    image: null,
    address: "Address",
    time: "Start - End",
    date: "Date",
    guests: 0,
    remaining: "tickets left",
    pageViews: "00",
    checkedIn: 0,
    active: false,
    isTemplate: true,
    progress: 0,
  },
];

interface EventCardProps {
  event: Event;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const textColor = event.active ? "white" : "text.secondary";

  return (
    <Card
      sx={{
        bgcolor: "#1f2a3d",
        height: "100%",
        ...(event.isTemplate && {
          border: "1px dashed rgba(255, 255, 255, 0.5)",
        }),
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Stack spacing={4}>
          <Stack spacing={6}>
            {event.image ? (
              <CardMedia
                component="img"
                height="328"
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

            {event.isLive && (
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
                      {event.time}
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
                      {event.date}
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
                {event.guests} Guests
              </Typography>

              {event.checkedIn !== undefined && (
                <Typography variant="body1" color="text.secondary">
                  {event.checkedIn} checked in
                </Typography>
              )}
            </Box>

            <LinearProgress
              variant="determinate"
              value={event.progress}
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
                {event.remaining}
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

const EventGrid: React.FC = () => {
  return (
    <Box>
      <Grid
        container
        spacing={3}
        sx={{
          p: 3,
          borderRadius: "5px",
          border: "1px dashed #9747ff",
        }}
      >
        {events.map((event) => (
          <Grid item xs={12} sm={6} md={6} key={event.id}>
            <EventCard event={event} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default EventGrid;
