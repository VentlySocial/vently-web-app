'use client'

import { Box, Chip, CardMedia, Stack, Typography } from "@mui/material";
import { useState, useEffect } from "react";
import { Event, EventStatus } from "../../infrastructure/mongodb/models/event";
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

interface EventCardDetailsProps {
    event: Event;
    textColor: string;
}

const EventCardDetails = ({ event, textColor }: EventCardDetailsProps) => {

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
    useEffect(() => {
        const currentTimeInEventTimezone = getCurrentDateInTimezone(event.event_times.timezone);
        
        if (event.status === EventStatus.PUBLISHED &&
            event.event_times.start_date <= currentTimeInEventTimezone &&
            event.event_times.end_date >= currentTimeInEventTimezone) {
        setIsLive(true);
        }
    }, [event]);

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
        
    return (
        <Stack spacing={4}>
            {event.image_url ? (
            <CardMedia
                component="img"
                height="164px"
                //TODO: fetch image from backend
                image={event.image_url}
                alt={event.name}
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

            <Stack>
            <Typography variant="h5" color={textColor} sx={{ mt: -1, fontWeight: 500 }}>
                {event.name}
            </Typography>

            <Box
                display="flex"
                justifyContent="space-between"
                alignItems="flex-end"
            >
                <Box width="218px">
                <Typography
                    variant="body2"
                    color={textColor}
                    sx={{ 
                    whiteSpace: "pre-line",
                    overflow: "wrap",
                    }}
                >
                    {event.location.address}, {event.location.city}, {event.location.state} {event.location.zip_code}
                </Typography>
                </Box>

                <Stack spacing={2} alignItems="flex-start">
                <Stack direction="row" spacing={2} alignItems="center">
                    <AccessTimeIcon
                    color={event.status === EventStatus.PUBLISHED ? "inherit" : "disabled"}
                    />
                    <Typography variant="body2" color={textColor}>
                    {event.event_times.start_date.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})} - {event.event_times.end_date.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})}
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
                    color={event.status === EventStatus.PUBLISHED ? "inherit" : "disabled"}
                    />
                    <Typography variant="body2" color={textColor}>
                    {MonthDayFormatter(event.event_times.start_date)}
                    </Typography>
                </Stack>
                </Stack>
            </Box>
            </Stack>
        </Stack>
    )
}

export default EventCardDetails