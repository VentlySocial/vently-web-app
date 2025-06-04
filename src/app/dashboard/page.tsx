import { 
  Box, 
  Typography, 
  Container, 
  Button
} from '@mui/material';
import EventGroup from '../../_components/organisms/event-group';
import { auth } from '@/app/auth';

export default async function DashboardPage() {

  const session = await auth();

  return (
    <Container maxWidth="lg">
      <EventGroup />
      <Box>
        <Typography variant="h4" component="h1">
          Dashboard
        </Typography>
        { session && session.user && (
          <Button variant="outlined" color="primary">
            Logout
          </Button>
        )}
      </Box>
    </Container>
  );
} 