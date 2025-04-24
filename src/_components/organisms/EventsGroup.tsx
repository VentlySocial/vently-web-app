import CalendarToday from "@mui/icons-material/CalendarToday";
import {
  Box,
  Grid,
  Typography,
  Icon
} from "@mui/material";
import React from "react";
import EventCard, { Event } from "../molecules/EventCard";

// Define the valid title types
type EventGroupTitle = "Drafts" | "Upcoming" | "Past";

// const EventGrid: React.FC = () => {
//   return (
//     <Box>
//       <Box
//         sx={{
//           p: 3,
//           borderRadius: "5px",
//           border: "1px dashed #9747ff",
//           display: 'grid',
//           gridTemplateColumns: {
//             xs: '1fr',
//             sm: '1fr 1fr',
//             md: '1fr 1fr',
//           },
//           gap: 3,
//         }}
//       >
//         {events.map((event) => (
//           <Box key={event.id}>
//             <EventCard event={event} />
//           </Box>
//         ))}
//       </Box>
//     </Box>
//   );
// };

// export default EventGrid;

interface EventsGroupProps {
  events: Event[];
  title: EventGroupTitle;
}

const EventsGroup = ({ events, title }: EventsGroupProps) => {

  if (events.length === 0) {
    return 
  }

  return (
    <Box
      sx={{
        bgcolor: "#111928",
        borderRadius: 1,
        p: 4,
      }}
    >
      <Typography 
        sx={{
          color: "white",
          mb: 4,
        }}
        variant="h6" 
      >
        {title}
      </Typography>

      <Grid 
        container 
        spacing={2}
      >
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </Grid>
    </Box>
  );
};

export default EventsGroup;
