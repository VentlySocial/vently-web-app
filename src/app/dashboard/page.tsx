import { 
  Box, 
  Typography, 
  Container, 
  Button
} from '@mui/material';

export default function DashboardPage() {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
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