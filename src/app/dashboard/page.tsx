import { 
  Box, 
  Typography, 
  Container, 
  Button
} from '@mui/material';

export default function DashboardPage() {
  return (
    <Container maxWidth="lg">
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