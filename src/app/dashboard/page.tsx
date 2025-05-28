import { 
  Box, 
  Typography, 
  Container, 
  Button
} from '@mui/material';
import EventGroup from '../../_components/organisms/event-group';
export default function DashboardPage() {
  return (
    <Container maxWidth="lg">
      <EventGroup />
      <Box>
        <Typography variant="h4" component="h1">
          Dashboard
        </Typography>
        <Button variant="outlined" color="primary">
          Logout
        </Button>
      </Box>
    </Container>
  );
} 