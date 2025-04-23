import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import {
  Box,
  Button,
  Card,
  Container,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import React from "react";

const EventForm = () => {
  // Data for the create event form
  const createEventData = {
    title: "Create Event",
    fields: {
      eventName: "",
      description: "",
      startTime: "",
      endTime: "",
      timezone: "GMT-8:00, Los Angeles",
      location: "",
      capacity: "50",
    },
    buttons: {
      primary: "Publish",
      secondary: "Save as draft",
    },
  };

  // Data for the edit event form
  const editEventData = {
    title: "Edit Event",
    fields: {
      eventName: "French House at Paris 75",
      description:
        "Join us for an unforgettable night at the Paris 75 in San Francisco! 🎉\n\nImmerse yourself in the vibrant nightlife with electrifying music, stunning performances, and a lively atmosphere.\n\nCelebrate the season with friends on December 14th! Enjoy complimentary entry before 9 PM. Don't miss out, RSVP now!",
      startTime: "10:00 PM",
      endTime: "1:00 AM",
      timezone: "GMT-8:00, Los Angeles",
      location: "515 Broadway,\nSan Francisco, CA 94133",
      capacity: "50",
    },
    buttons: {
      primary: "Save changes",
      secondary: "Discard changes",
    },
  };

  // Function to render a form section
  const renderFormSection = (formData, isEditMode = false) => {
    return (
      <Card
        sx={{
          bgcolor: "#111928",
          color: "white",
          borderRadius: 1,
          boxShadow:
            "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px rgba(0,0,0,0.14), 0px 1px 3px rgba(0,0,0,0.12)",
          mb: 2,
          width: "100%",
        }}
      >
        <Box p={2}>
          <Typography variant="h5" component="h2">
            {formData.title}
          </Typography>
        </Box>

        <Box p={2}>
          <Stack spacing={4}>
            {/* Event Name */}
            <Box>
              <TextField
                label={isEditMode ? "Event name" : "Event"}
                fullWidth
                variant="filled"
                value={formData.fields.eventName}
                InputProps={{
                  disableUnderline: true,
                  style: { color: "white" },
                }}
                InputLabelProps={{
                  style: { color: "rgba(255, 255, 255, 0.7)" },
                }}
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.09)",
                  borderRadius: "4px 4px 0 0",
                  "& .MuiFilledInput-root": {
                    bgcolor: "transparent",
                  },
                }}
              />
              <FormHelperText
                sx={{ color: "rgba(255, 255, 255, 0.7)", px: 1.5, pt: 0.5 }}
              >
                Must submit a event name
              </FormHelperText>
            </Box>

            {/* Description */}
            <Box>
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={isEditMode ? 6 : 1}
                variant="filled"
                value={formData.fields.description}
                InputProps={{
                  disableUnderline: true,
                  style: { color: "white" },
                }}
                InputLabelProps={{
                  style: {
                    color: "rgba(255, 255, 255, 0.7)",
                    fontWeight: isEditMode ? "bold" : "normal",
                  },
                }}
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.09)",
                  borderRadius: "4px 4px 0 0",
                  "& .MuiFilledInput-root": {
                    bgcolor: "transparent",
                  },
                }}
              />
              {!isEditMode && (
                <FormHelperText
                  sx={{ color: "rgba(255, 255, 255, 0.7)", px: 1.5, pt: 0.5 }}
                >
                  Must submit a description
                </FormHelperText>
              )}
            </Box>

            {/* Time and Timezone */}
            <Grid container spacing={2}>
              {/* Start Time */}
              <Grid item xs={4}>
                <TextField
                  label="Start Time"
                  fullWidth
                  variant="filled"
                  value={formData.fields.startTime}
                  InputProps={{
                    disableUnderline: true,
                    style: { color: "white" },
                  }}
                  InputLabelProps={{
                    style: { color: "rgba(255, 255, 255, 0.7)" },
                  }}
                  sx={{
                    bgcolor: "rgba(255, 255, 255, 0.09)",
                    borderRadius: "4px 4px 0 0",
                    "& .MuiFilledInput-root": {
                      bgcolor: "transparent",
                    },
                  }}
                />
                {!isEditMode && (
                  <FormHelperText
                    sx={{ color: "rgba(255, 255, 255, 0.7)", px: 1.5, pt: 0.5 }}
                  >
                    Must select a time
                  </FormHelperText>
                )}
              </Grid>

              {/* End Time */}
              <Grid item xs={4}>
                <TextField
                  label="End Time"
                  fullWidth
                  variant="filled"
                  value={formData.fields.endTime}
                  InputProps={{
                    disableUnderline: true,
                    style: { color: "white" },
                  }}
                  InputLabelProps={{
                    style: { color: "rgba(255, 255, 255, 0.7)" },
                  }}
                  sx={{
                    bgcolor: "rgba(255, 255, 255, 0.09)",
                    borderRadius: "4px 4px 0 0",
                    "& .MuiFilledInput-root": {
                      bgcolor: "transparent",
                    },
                  }}
                />
                {!isEditMode && (
                  <FormHelperText
                    sx={{ color: "rgba(255, 255, 255, 0.7)", px: 1.5, pt: 0.5 }}
                  >
                    Must select a time
                  </FormHelperText>
                )}
              </Grid>

              {/* Timezone */}
              <Grid item xs={4}>
                <FormControl
                  variant="filled"
                  fullWidth
                  sx={{
                    bgcolor: "rgba(255, 255, 255, 0.09)",
                    borderRadius: "4px 4px 0 0",
                    "& .MuiFilledInput-root": {
                      bgcolor: "transparent",
                    },
                  }}
                >
                  <InputLabel
                    id="timezone-label"
                    sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                  >
                    Timezone
                  </InputLabel>
                  <Select
                    labelId="timezone-label"
                    value={formData.fields.timezone}
                    IconComponent={ArrowDropDownIcon}
                    disableUnderline
                    sx={{ color: "white" }}
                  >
                    <MenuItem value="GMT-8:00, Los Angeles">
                      GMT-8:00, Los Angeles
                    </MenuItem>
                  </Select>
                </FormControl>
                <FormHelperText
                  sx={{ color: "rgba(255, 255, 255, 0.7)", px: 1.5, pt: 0.5 }}
                >
                  Select a timezone
                </FormHelperText>
              </Grid>
            </Grid>

            {/* Location */}
            <Box>
              <TextField
                label="Event Location"
                fullWidth
                multiline={isEditMode}
                rows={isEditMode ? 2 : 1}
                variant="filled"
                value={formData.fields.location}
                InputProps={{
                  disableUnderline: true,
                  style: { color: "white" },
                }}
                InputLabelProps={{
                  style: { color: "rgba(255, 255, 255, 0.7)" },
                }}
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.09)",
                  borderRadius: "4px 4px 0 0",
                  "& .MuiFilledInput-root": {
                    bgcolor: "transparent",
                  },
                }}
              />
              {!isEditMode && (
                <FormHelperText
                  sx={{ color: "rgba(255, 255, 255, 0.7)", px: 1.5, pt: 0.5 }}
                >
                  Must enter a location
                </FormHelperText>
              )}
            </Box>

            {/* Map */}
            <Box
              sx={{
                height: 200,
                width: "100%",
                bgcolor: "#2f3b52",
                borderRadius: 1,
                backgroundImage: isEditMode
                  ? "url(/image.png)"
                  : "url(/screenshot-2025-04-15-at-12-54-15-PM-1.png)",
                backgroundSize: "100% 100%",
              }}
            />

            {/* Capacity */}
            <Box>
              <TextField
                label="Capacity"
                fullWidth
                variant="filled"
                value={formData.fields.capacity}
                InputProps={{
                  disableUnderline: true,
                  style: { color: "white" },
                }}
                InputLabelProps={{
                  style: { color: "rgba(255, 255, 255, 0.7)" },
                }}
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.09)",
                  borderRadius: "4px 4px 0 0",
                  "& .MuiFilledInput-root": {
                    bgcolor: "transparent",
                  },
                }}
              />
              <FormHelperText
                sx={{ color: "rgba(255, 255, 255, 0.7)", px: 1.5, pt: 0.5 }}
              >
                Specify the maximum number of attendees, or leave blank for
                unlimited capacity
              </FormHelperText>
            </Box>
          </Stack>
        </Box>

        {/* Buttons */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1,
            p: 2,
          }}
        >
          <Button
            variant="outlined"
            sx={{
              color: "white",
              borderColor: "#9e9e9e",
              textTransform: "none",
            }}
          >
            {formData.buttons.secondary}
          </Button>
          <Button
            variant="contained"
            sx={{
              bgcolor: "#e0e0e0",
              color: "rgba(0, 0, 0, 0.87)",
              textTransform: "none",
            }}
          >
            {formData.buttons.primary}
          </Button>
        </Box>
      </Card>
    );
  };

  return (
    <Container maxWidth="md" sx={{ py: 2 }}>
      <Stack spacing={2}>
        {renderFormSection(createEventData)}
        {renderFormSection(editEventData, true)}
      </Stack>
    </Container>
  );
};

export default EventForm;
