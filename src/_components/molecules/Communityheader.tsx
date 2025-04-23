"use client"

import MenuIcon from "@mui/icons-material/Menu";
import { 
    Stack, 
    IconButton,
    Typography
} from "@mui/material"

//TODO: take in a community object once made
const CommunityHeader = () => {
    return (
        <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{ flexGrow: 1 }}
        >
            {/*TODO: change to a community logo picture, probably make this an atom */}
            <IconButton
                color="inherit"
                edge="start"
                sx={{
                borderRadius: "100px",
                p: 2,
                }}
            >
                <MenuIcon sx={{ width: 24, height: 24 }} />
            </IconButton>

            {/** TODO: change to a community header, probably make this an atom */}
            <Typography variant="h6" component="div" color="primary.white">
                Plunge Party
            </Typography>
        </Stack>
    )
}

export default CommunityHeader