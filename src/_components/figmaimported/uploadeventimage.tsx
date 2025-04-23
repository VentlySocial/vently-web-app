import { Box, Button, Card, CardContent, Stack } from "@mui/material";
import React from "react";

const ImageUploadCard = () => {
  // Sample data for the cards
  const cards = [
    {
      id: 1,
      hasImage: false,
      buttonText: "Upload Image",
      imageUrl: "",
    },
    {
      id: 2,
      hasImage: true,
      buttonText: "Change Image",
      imageUrl: "/neon-light-party.png",
    },
  ];

  return (
    <Box
      sx={{
        width: 346,
        height: 708,
        position: "relative",
        border: "1px dashed #9747ff",
        borderRadius: "5px",
        overflow: "hidden",
      }}
    >
      <Stack spacing={4} sx={{ p: 4 }}>
        {cards.map((card) => (
          <Card
            key={card.id}
            sx={{
              width: "100%",
              bgcolor: "#111928",
              borderRadius: 1,
              boxShadow:
                "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px rgba(0,0,0,0.14), 0px 1px 3px rgba(0,0,0,0.12)",
            }}
          >
            <CardContent sx={{ p: 4, pb: 0 }}>
              <Box
                sx={{
                  height: 240,
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  backgroundImage: card.hasImage
                    ? `url(${card.imageUrl})`
                    : "none",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "rgba(255, 255, 255, 0.08)",
                    overflow: "hidden",
                  }}
                >
                  {/* This is the diagonal line element that appears in both cards */}
                  <Box
                    sx={{
                      width: 99.41,
                      height: 240,
                      position: "relative",
                      transform: "rotate(-45deg)",
                    }}
                  >
                    <Box
                      sx={{
                        position: "relative",
                        alignSelf: "stretch",
                        width: 2,
                        marginTop: "-1px",
                        marginBottom: "-1px",
                        transform: "rotate(24.47deg)",
                      }}
                    />
                  </Box>
                </Box>
              </Box>
            </CardContent>
            <Box sx={{ px: 4, pb: 4, pt: 0, display: "flex", width: "100%" }}>
              <Button
                fullWidth
                variant="outlined"
                sx={{
                  py: 2,
                  borderColor: "rgba(255, 255, 255, 0.5)",
                  color: "white",
                  textTransform: "none",
                  fontFamily: "'Roboto-Medium', Helvetica",
                  fontWeight: 500,
                  fontSize: 15,
                  letterSpacing: "0.46px",
                  lineHeight: "26px",
                }}
              >
                {card.buttonText}
              </Button>
            </Box>
          </Card>
        ))}
      </Stack>
    </Box>
  );
};

export default ImageUploadCard;