"use client";

import NotificationsIcon from "@mui/icons-material/Notifications";
import {
    Avatar,
    IconButton,
    AppBar as MuiAppBar,
    Stack,
    Toolbar,
    Typography,
} from "@mui/material";
import React from "react";

import CommunityHeader from "../molecules/CommunityHeader";

const NavBar = () => {
    return (
        <MuiAppBar
            position="static"
            sx={{
                background:
                "linear-gradient(90deg, rgba(137,74,201,1) 0%, rgba(101,65,184,1) 100%)",
                px: 3,
                py: 0,
            }}
        >
        <Toolbar disableGutters sx={{ minHeight: 64 }}>

            {/* TODO: change to be communicty icon */}
            <CommunityHeader/>

            {/* TODO: add functionality routing to settings or creating a dropdown menu */}
            <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ width: 123 }}
            >
            <IconButton
                color="inherit"
                sx={{
                    p: 1,
                    borderRadius: "100px",
                }}
            >
                <NotificationsIcon sx={{ width: 35, height: 35 }} />
            </IconButton>

            {/* TODO: change to user avatar, probably make it a clickable component in the atom place */}
            <Avatar
                sx={{
                width: 40,
                height: 40,
                bgcolor: "components.avatar.fill",
                }}
            >
                <Typography
                    sx={{
                        fontSize: "20px",
                        fontWeight: 400,
                        letterSpacing: "0.14px",
                        lineHeight: "20px",
                        color: "background.paper",
                    }}
                >
                    OP
                </Typography>
            </Avatar>
            </Stack>
        </Toolbar>
        </MuiAppBar>
    );
};

export default NavBar;
