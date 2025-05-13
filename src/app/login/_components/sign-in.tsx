import {
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { JSX } from 'react';
import { VentlyLogo } from './custom-icons';

const SignIn = (): JSX.Element => {
  return (
    <Paper
      sx={{
        width: '685px',
        bgcolor: '#07101c',
        borderRadius: '16px',
        border: '2px solid #222a38',
        p: 5,
      }}>
      <Stack spacing={4}>
        {/* Logo */}
        <Box sx={{ width: '171px', height: '53.13px', position: 'relative' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '14.66px',
              position: 'relative',
              top: '7px',
              left: '5px',
            }}>
            {/* This would be your logo component */}
            <Box
              component='div'
              sx={{
                width: '53.74px',
                height: '53.74px',
                mt: '-7.33px',
                mb: '-7.33px',
              }}>
              {/* Placeholder for the Icon component */}
              <VentlyLogo />
            </Box>
            <Typography
              sx={{
                fontFamily: "'DM Sans-SemiBold', Helvetica",
                fontWeight: 600,
                color: 'white',
                fontSize: '31.8px',
              }}>
              Vently
            </Typography>
          </Box>
        </Box>

        {/* Sign in heading */}
        <Typography
          variant='h4'
          sx={{
            color: 'white',
            fontSize: '34px',
            letterSpacing: '0.25px',
            lineHeight: 1.235,
            fontWeight: 400,
          }}>
          Sign in
        </Typography>

        {/* Form fields */}
        <Stack spacing={6}>
          <Stack spacing={2}>
            <Stack key='phone-number' spacing={1}>
              <Typography
                sx={{
                  fontFamily: "'Roboto-Regular', Helvetica",
                  color: '#ffffffb2',
                  fontSize: '16px',
                  lineHeight: '24px',
                  letterSpacing: '0.15px',
                }}>
                Phone Number
              </Typography>
              <TextField
                fullWidth
                id='phone-number'
                placeholder='+1'
                InputProps={{
                  sx: {
                    height: '68px',
                    bgcolor: '#05070a',
                    borderRadius: '12px',
                    border: '1px solid #222631',
                    color: '#ffffffb2',
                    fontSize: '20px',
                    lineHeight: '32px',
                    '& .MuiOutlinedInput-notchedOutline': {
                      border: 'none',
                    },
                  },
                }}
              />
            </Stack>
          </Stack>

          {/* Sign in button */}
          <Button
            variant='contained'
            fullWidth
            sx={{
              height: '68px',
              bgcolor: 'white',
              borderRadius: '12px',
              color: 'black',
              textTransform: 'none',
              '&:hover': {
                bgcolor: '#f5f5f5',
              },
            }}>
            <Typography
              sx={{
                fontFamily: "'Roboto-Medium', Helvetica",
                fontWeight: 500,
                fontSize: '26px',
                lineHeight: '41.6px',
                letterSpacing: '0.15px',
              }}>
              Sign in
            </Typography>
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default SignIn;
