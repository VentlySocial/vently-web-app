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
import ProgressBar from "../atoms/progress-bar";
import { wrap } from "module";
import EventCardDetails from "./event-card-details";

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

  return (
    <Card
      sx={{
        bgcolor: "#1f2a3d",
        height: "auto",
        width: "100%",
        maxWidth: "476px",
        position: "relative",
      }}
    >
      <CardContent>
        <Stack spacing={2}>

          <EventCardDetails event={event} textColor={textColor} />

          <Divider sx={{ bgcolor: "#353c48" }} />

          <ProgressBar maxCapacity={event.capacity} progress={event.registered} unit="Guests" progressText="checked in" maxCapacityText="remaining" color={textColor} />

          <Divider sx={{ bgcolor: "#353c48" }} />
          
          <Box>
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
