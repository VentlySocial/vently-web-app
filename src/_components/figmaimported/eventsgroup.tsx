import AccessTime from "@mui/icons-material/AccessTime";
import CalendarToday from "@mui/icons-material/CalendarToday";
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

export interface EventData {
  id: number;
  title: string;
  location: string;
  time: string;
  date: string;
  image: string;
  guests: number;
  remaining: string;
  pageViews: number;
  isLive: boolean;
  textColor: string;
}

// Mock data for events
const eventsData: EventData[] = [
  {
    id: 1,
    title: "Brunch",
    location: "1015 Folsom, San Francisco, CA 94103",
    time: "10:00 PM - 1:00PM",
    date: "March 28th",
    image: "/image-2.png",
    guests: 120,
    remaining: "300 spots remaining",
    pageViews: 249,
    isLive: true,
    textColor: "#cfcfcf",
  },
  {
    id: 2,
    title: "Cocktail Party",
    location: "1015 Folsom, San Francisco, CA 94103",
    time: "10:00 PM - 1:00PM",
    date: "March 28th",
    image: "./image.png",
    guests: 120,
    remaining: "300 tickets remaining",
    pageViews: 249,
    isLive: false,
    textColor: "white",
  },
  {
    id: 3,
    title: "Cocktail Party",
    location: "1015 Folsom, San Francisco, CA 94103",
    time: "10:00 PM - 1:00PM",
    date: "March 28th",
    image: "./image-3.png",
    guests: 120,
    remaining: "300 tickets remaining",
    pageViews: 249,
    isLive: false,
    textColor: "white",
  },
];

const EventsGroup = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        p: 2,
        bgcolor: "#111928",
        borderRadius: 1,
      }}
    >
      <Typography variant="h6" color="white">
        Upcoming
      </Typography>

      <Grid container spacing={2}>
        {eventsData.map((event) => (
          <Grid item xs={12} md={4} key={event.id}>
            <Card
              sx={{
                bgcolor: "#1f2a3d",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                borderRadius: 1,
                boxShadow: 1,
                overflow: "hidden",
              }}
            >
              <Box sx={{ position: "relative" }}>
                <CardMedia
                  component="img"
                  height="328"
                  image={event.image}
                  alt={event.title}
                />
                {event.isLive && (
                  <Chip
                    label="Live"
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 16,
                      right: 16,
                      bgcolor: "#388e3c",
                      color: "white",
                      borderRadius: "100px",
                    }}
                  />
                )}
              </Box>

              <CardContent
                sx={{
                  p: 2,
                  flexGrow: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="h4" color="white" gutterBottom>
                    {event.title}
                  </Typography>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-end"
                  >
                    <Box>
                      <Typography
                        variant="subtitle1"
                        color={event.textColor}
                        sx={{ whiteSpace: "pre-line" }}
                      >
                        {event.location}
                      </Typography>
                    </Box>

                    <Stack spacing={1}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <AccessTime
                          fontSize="small"
                          sx={{ color: event.textColor }}
                        />
                        <Typography variant="subtitle1" color={event.textColor}>
                          {event.time}
                        </Typography>
                      </Stack>

                      <Stack direction="row" spacing={1} alignItems="center">
                        <CalendarToday
                          fontSize="small"
                          sx={{ color: event.textColor }}
                        />
                        <Typography variant="subtitle1" color={event.textColor}>
                          {event.date}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </Box>

                <Divider sx={{ bgcolor: "#353c48" }} />

                <Box py={1}>
                  <Typography variant="h6" color="white" gutterBottom>
                    {event.guests} Guests
                  </Typography>

                  <LinearProgress
                    variant="determinate"
                    value={30}
                    sx={{
                      height: 4,
                      bgcolor: "rgba(17, 25, 40, 0.6)",
                      mb: 1,
                      "& .MuiLinearProgress-bar": {
                        bgcolor: "#c8a5e8",
                      },
                    }}
                  />

                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box
                      sx={{
                        width: 11,
                        height: 11,
                        bgcolor: "#5b4d68",
                        borderRadius: "50%",
                      }}
                    />
                    <Typography variant="body2" color="white">
                      {event.remaining}
                    </Typography>
                  </Stack>
                </Box>

                <Box
                  pt={2}
                  mt="auto"
                  sx={{
                    borderTop: 1,
                    borderColor: "#353c48",
                  }}
                >
                  <Typography
                    variant="overline"
                    color="rgba(255, 255, 255, 0.7)"
                  >
                    PAGE VIEWS
                  </Typography>
                  <Typography variant="h5" color="white">
                    {event.pageViews}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default EventsGroup;
