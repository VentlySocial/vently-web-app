import {
    Box,
    Card,
    CardContent,
    Divider,
    Stack,
    Typography,
} from "@mui/material";
import React from "react";
import ProgressBar from "../atoms/progress-bar";
import EventCardDetails from "./event-card-details";
import { Event, EventStatus } from "../../infrastructure/mongodb/models/event";

interface EventCardProps {
    event: Event;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {

    const textColor = (event.status === EventStatus.PUBLISHED && event.event_times.end_date >= new Date()) ? "white" : "text.secondary";
    const capacity = event.ticket_tiers.reduce((acc, tier) => acc + (tier.capacity || 0), 0);
    const registered = event.ticket_tiers.reduce((acc, tier) => acc + (tier.number_remaining || 0), 0); 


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

                <ProgressBar maxCapacity={capacity} progress={registered} unit="Guests" progressText="checked in" maxCapacityText="remaining" color={textColor} />

                <Divider sx={{ bgcolor: "#353c48" }} />
                
                <Box>
                    <Stack>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        letterSpacing="1px"
                        sx={{ lineHeight: "31.9px" }}
                    >
                        REGISTRATIONS
                    </Typography>
                    <Typography variant="h5" color={textColor} fontWeight="normal">
                        {registered}
                    </Typography>
                    </Stack>
                </Box>
                </Stack>
            </CardContent>
        </Card>
    );
};

export default EventCard;