"use client";
//TODO: Think needs to be client because of the image upload

import {
    Button,
    Card,
    CardActions,
    CardContent,
    Box as MuiBox,
    Paper,
    Stack,
} from "@mui/material";
import React from "react";

const UploadImage = () => {
// Data for the image cards
const imageCards = [
    {
        id: 1,
        buttonText: "Upload Image",
        imageURL: null,
    },
    {
        id: 2,
        hasImage: true,
        buttonText: "Change Image",
        imageURL: "/neon-light-party.png",
    },
];

return (
    <MuiBox sx={{ position: "relative", width: 346, height: 708 }}>
            <Card
                sx={{
                    bgcolor: "#111928",
                    borderRadius: 1,
                    boxShadow:
                    "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px rgba(0,0,0,0.14), 0px 1px 3px rgba(0,0,0,0.12)",
                }}
            >
            <CardContent sx={{ p: 4 }}>
                <MuiBox
                    sx={{
                        height: 240,
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        ...(imageCards[0].imageURL && {
                        backgroundImage: `url(${imageCards[0].imageURL})`,
                        backgroundSize: "cover",
                        backgroundPosition: "50% 50%",
                        }),
                    }}
                >
                <MuiBox
                    sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    flexGrow: 1,
                    alignSelf: "stretch",
                    bgcolor: "rgba(255, 255, 255, 0.08)",
                    overflow: "hidden",
                    }}
                >
                    <MuiBox
                        sx={{
                            width: "99.41px",
                            height: 240,
                            display: "flex",
                            alignItems: "flex-start",
                            transform: "rotate(-45deg)",
                        }}
                    >
                    <MuiBox
                        sx={{
                            alignSelf: "stretch",
                            width: "2px",
                            mt: "-1px",
                            mb: "-1px",
                            transform: "rotate(24.47deg)",
                        }}
                    />
                    </MuiBox>
                </MuiBox>
                </MuiBox>
            </CardContent>

            <CardActions sx={{ px: 4, pb: 4, pt: 0 }}>
                {/* TODO: add button to upload image */}
                <Button
                    fullWidth
                    variant="outlined"
                    sx={{
                        color: "white",
                        borderColor: "rgba(255, 255, 255, 0.5)",
                        textTransform: "none",
                        py: 1,
                        fontFamily: "'Roboto-Medium', Helvetica",
                        fontWeight: 500,
                        fontSize: "15px",
                        letterSpacing: "0.46px",
                        lineHeight: "26px",
                    }}
                >
                    {imageCards[0].imageURL === null ? "Upload Image" : "Change Image"}
                </Button>
            </CardActions>
        </Card>
    </MuiBox>
);
};

export default UploadImage;  