"use client"

import { 
  Box, 
  Typography,
  Stack,
  Button,
  Icon,
  Link
} from "@mui/material"
import { Add, CalendarToday } from "@mui/icons-material";

import SearchBar from "../../_components/molecules/SearchBar";
import EventsGroup from "../../_components/organisms/EventsGroup"; 
import EventCard, { Event } from "../../_components/molecules/EventCard";

import { useEffect, useState } from "react";
import Loading from "@/_components/atoms/Loading";

export default function Home() {
  
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Event[]>([]);
  const [upcoming, setUpcoming] = useState<Event[]>([]);
  const [past, setPast] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {  
    const events = [
      {
        id: 1,
        title: "Brunch",
        description: "Join us for a delightful brunch experience with friends and family.",
        imageURL: null,
        streetAddress: "1015 Folsom",
        city: "San Francisco",
        state: "CA",
        zip: "94103",
        startDate: new Date("2023-03-28T10:00:00"),
        endDate: new Date("2023-03-28T13:00:00"),
        timezone: "America/Los_Angeles",
        capacity: 420,
        registered: 120,
        pageViews: 249,
        active: true,
      },
      {
        id: 2,
        title: "Cocktail Party",
        description: "Elegant evening featuring handcrafted cocktails and appetizers.",
        imageURL: null,
        streetAddress: "1015 Folsom",
        city: "San Francisco",
        state: "CA",
        zip: "94103",
        startDate: new Date("2023-03-28T22:00:00"),
        endDate: new Date("2023-03-29T01:00:00"),
        timezone: "America/Los_Angeles",
        capacity: 420,
        registered: 120,
        pageViews: 249,
        active: false,
      },
      {
        id: 3,
        title: "Cocktail Party",
        description: "Networking event with signature drinks and live music.",
        imageURL: null,
        streetAddress: "1015 Folsom",
        city: "San Francisco",
        state: "CA",
        zip: "94103",
        startDate: new Date("2023-03-28T22:00:00"),
        endDate: new Date("2023-03-29T01:00:00"),
        timezone: "America/Los_Angeles",
        capacity: 420,
        registered: 120,
        pageViews: 249,
        active: true,
      },
      {
        id: 4,
        title: "Some Party",
        description: "A template for your next amazing event.",
        imageURL: null,
        streetAddress: "Address",
        city: "City",
        state: "State",
        zip: "Zip",
        startDate: new Date("2027-01-01T18:00:00Z"),
        endDate: new Date("2027-01-01T23:00:00Z"),
        timezone: "UTC",
        capacity: 100,
        registered: 0,
        pageViews: 0,
        active: false,
      },
      {
        id: 5,
        title: "Some Party",
        description: "A template for your next amazing event.",
        imageURL: null,
        streetAddress: "Address",
        city: "City",
        state: "State",
        zip: "Zip",
        startDate: new Date("2027-01-01T18:00:00Z"),
        endDate: new Date("2027-01-01T23:00:00Z"),
        timezone: "UTC",
        capacity: 100,
        registered: 0,
        pageViews: 0,
        active: true,
      },
      {
        id: 6,
        title: "Some Party",
        description: "A template for your next amazing event.",
        imageURL: null,
        streetAddress: "Address",
        city: "City",
        state: "State",
        zip: "Zip",
        startDate: new Date("2027-01-01T18:00:00Z"),
        endDate: new Date("2027-01-01T23:00:00Z"),
        timezone: "UTC",
        capacity: 100,
        registered: 0,
        pageViews: 0,
        active: true,
      },
      {
        id: 7,
        title: "Live Some Party",
        description: "A template for your next amazing event.",
        imageURL: null,
        streetAddress: "Address",
        city: "City",
        state: "State",
        zip: "Zip",
        startDate: new Date("2016-01-01T18:00:00Z"),
        endDate: new Date("2027-01-01T23:00:00Z"),
        timezone: "UTC",
        capacity: 100,
        registered: 60,
        pageViews: 0,
        active: true,
      },
      {
        id: 8,
        title: "Some Party",
        description: "A template for your next amazing event.",
        imageURL: null,
        streetAddress: "Address",
        city: "City",
        state: "State",
        zip: "Zip",
        startDate: new Date("2027-01-01T18:00:00Z"),
        endDate: new Date("2027-01-01T23:00:00Z"),
        timezone: "UTC",
        capacity: 100,
        registered: 75,
        pageViews: 0,
        active: true,
      },
      {
        id: 9,
        title: "Some Party",
        description: "A template for your next amazing event.",
        imageURL: null,
        streetAddress: "Address",
        city: "City",
        state: "State",
        zip: "Zip",
        startDate: new Date("2027-01-01T18:00:00Z"),
        endDate: new Date("2027-01-01T23:00:00Z"),
        timezone: "UTC",
        capacity: 100,
        registered: 50,
        pageViews: 0,
        active: true,
      },
    ] as Event[];
    setDrafts(events.filter((event) => !event.active));
    setUpcoming(events.filter((event) => event.active && event.endDate >= new Date()));
    setPast(events.filter((event) => event.active && event.endDate < new Date()));
    setLoading(false);
  }, []);

  // TODO: Mock data for events, replace with actual data from backend based off query

  if (loading) {
    return <Loading />;
  }

  if (drafts.length === 0 && upcoming.length === 0 && past.length === 0) {
    return (
      <Stack
        direction="column"
        alignItems="center"
        justifyContent="center"
        spacing={4}
        sx={{
          bgcolor: "black",
          width: "100%",
          height: "100%",
          padding: 2,
        }}
      >
        <Box
          sx={{
            width: 157,
            height: 157,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <CalendarToday
            sx={{ width: "100%", height: "100%", color: "#9e9e9e" }}
          />
        </Box>
    
        <Typography
          variant="h3"
          sx={{
            color: "rgba(255, 255, 255, 0.7)",
            textAlign: "center",
          }}
        >
          Create your first event
        </Typography>
    
        <Link href="/createedit">
          <Button
            variant="contained"
            startIcon={<Add />}
          sx={{
            bgcolor: "#e0e0e0",
            color: "black",
            borderRadius: 1,
            "&:hover": {
              bgcolor: "#d0d0d0",
            },
            textTransform: "none",
            padding: "6px 16px",
          }}
        >
            Create Event
          </Button>
        </Link>
      </Stack>
    );
  }
  
  return (
    <Stack
      spacing={3}
      pt={3}
      pb={3}
      px={2}
      sx={{ width: '100%' }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        width="100%"
      >
        <Typography variant="h6" color="white">
          Manage
        </Typography>

        <Link href="/createedit">
          <Button
            variant="contained"
            startIcon={<Add />}
            //TODO: add routing to create event page
          sx={{
              backgroundColor: "#e0e0e0",
              color: "black",
              borderRadius: 1,
              "&:hover": {
              backgroundColor: "#d0d0d0",
              },
          }}
        >
          Create Event
        </Button>
        </Link>
      </Stack>

      <SearchBar query={query} setQuery={setQuery} />
      
      {drafts.length > 0 && <EventsGroup events={drafts} title="Drafts" />}
      {upcoming.length > 0 && <EventsGroup events={upcoming} title="Upcoming" />}
      {past.length > 0 && <EventsGroup events={past} title="Past" />}
    </Stack>
  );
}
