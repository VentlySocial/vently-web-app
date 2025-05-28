'use client'

import {
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { JSX, useState } from 'react';
import { VentlyLogo } from './custom-icons';

const SignIn = (): JSX.Element => {
  const [showVerification, setShowVerification] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSendCode = async () => {
    try {
      const response = await fetch('/api/auth/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber })
      });
      
      if (!response.ok) {
        throw new Error('Failed to send verification code');
      }
      setShowVerification(true);
    } catch (error) {
      console.error('Error sending verification code:', error);
    }
  };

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
            <Box
              component='div'
              sx={{
                width: '53.74px',
                height: '53.74px',
                mt: '-7.33px',
                mb: '-7.33px',
              }}>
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
          {showVerification ? 'Enter Verification Code' : 'Sign in'}
        </Typography>

        {/* Form fields */}
        <Stack spacing={6}>
          <Stack spacing={2}>
            {!showVerification ? (
              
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
                  id='phoneNumber'
                  placeholder='+1'
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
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
                          <Button
            variant='contained'
            fullWidth
            onClick={handleSendCode}
            sx={{
              height: '68px',
              bgcolor: 'white',
              borderRadius: '12px',
              color: 'black',
              textTransform: 'none',
              '&:hover': {
                bgcolor: '#f5f5f5',
              },
            }}>Send Code</Button>
              </Stack>
            ) : (
              <form action="/auth/signIn/credentials" method="POST">
                <input type="hidden" name="phoneNumber" value={phoneNumber} />
              <Stack key='verification-code' spacing={1}>
                <Typography
                  sx={{
                    fontFamily: "'Roboto-Regular', Helvetica",
                    color: '#ffffffb2',
                    fontSize: '16px',
                    lineHeight: '24px',
                    letterSpacing: '0.15px',
                  }}>
                  Verification Code
                </Typography>
                <TextField
                  fullWidth
                  id='code'
                  placeholder='Enter 6-digit code'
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
              <Button
            variant='contained'
            fullWidth
            type='submit'
            sx={{
              height: '68px',
              bgcolor: 'white',
              borderRadius: '12px',
              color: 'black',
              textTransform: 'none',
              '&:hover': {
                bgcolor: '#f5f5f5',
              },
            }}>Verify</Button>
              </form>
            )}
          </Stack>

          {/* Action button */}


        </Stack>
      </Stack>
    </Paper>
  );
};

export default SignIn;
