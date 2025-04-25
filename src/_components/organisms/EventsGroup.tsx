import CalendarToday from "@mui/icons-material/CalendarToday";
import {
  Box,
  Typography,
  Grid,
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
        display: "flex",
        flexDirection: "column",
        gap: 2,
        p: 2,
        bgcolor: "background.paperElevation1",
        borderRadius: 1,
      }}
    >
      <Typography 
        sx={{
          color: "white",
        }}
        variant="h6" 
      >
        {title}
      </Typography>

      <Box 
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
          gap: 4,
          width: '100%',
          justifyContent: 'space-between',
          alignItems: 'space-between',
          '& > *': {
            display: 'flex',
            justifyContent: 'center',
          },
        }}
      >
        {events.map((event) => (
          <Box key={event.id} sx={{ width: '100%', maxWidth: '480px' }}>
            <EventCard event={event} />
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default EventsGroup;
