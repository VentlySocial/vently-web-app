import { Box, CircularProgress, Stack } from "@mui/material";

const Loading = () => {
    return (      
        <Stack
            direction="column"
            alignItems="center"
            justifyContent="center"
            spacing={4}
            sx={{
            bgcolor: "black",
            width: "100%",
            height: "100%",
            padding: 2,
            }}
        >
            <Box
                sx={{
                    width: 157,
                    height: 157,
                    display: "flex",
                    justifyContent: "center",
                }}
            >
                <CircularProgress 
                    color="primary"
                />
            </Box>
        </Stack>
    );
};

export default Loading;