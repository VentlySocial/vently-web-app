import React, { useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

export default function MUIWithTailwindExample() {
  const [text, setText] = useState('');

  return (
    <div className="flex flex-col items-center justify-center p-6 w-full max-w-md mx-auto">
      <Card className="w-full shadow-xl overflow-hidden">
        <CardContent className="p-6">
          <Typography variant="h5" component="div" className="mb-4 text-center text-blue-600">
            Material UI + Tailwind CSS
          </Typography>
          
          <Typography variant="body1" className="mb-4 text-gray-700">
            This component demonstrates the usage of Material UI components with Tailwind CSS utility classes.
          </Typography>
          
          <TextField
            label="Enter some text"
            variant="outlined"
            fullWidth
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mb-4"
          />
          
          <Stack direction="row" spacing={2} className="justify-center mt-4">
            <Button 
              variant="contained" 
              color="primary"
              className="bg-blue-600 hover:bg-blue-700"
            >
              MUI Button
            </Button>
            
            <button 
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-md transition-transform hover:scale-105"
              onClick={() => alert('Tailwind Button Clicked!')}
            >
              Tailwind Button
            </button>
          </Stack>
          
          {text && (
            <Box className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
              <Typography variant="body2">
                You typed: <span className="font-bold text-green-600">{text}</span>
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 