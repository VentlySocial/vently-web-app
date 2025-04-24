"use client";

import NotificationsIcon from "@mui/icons-material/Notifications";
import {
    IconButton,
    AppBar as MuiAppBar,
    Stack,
    Toolbar,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import React from "react";

import CommunityHeader from "../molecules/CommunityHeader";
import UserAvatar from "../atoms/UserAvatar";

const NavBar = () => {
    return (
        <MuiAppBar
            position="static"
            sx={{
                height: 64,
                background:
                "linear-gradient(90deg, rgba(137,74,201,1) 0%, rgba(101,65,184,1) 100%)",
                px: 3,
                py: 0,
            }}
        >
        <Toolbar disableGutters sx={{ minHeight: 64 }}>
            <IconButton
                color="inherit"
                edge="start"
                sx={{
                    borderRadius: "100px",
                    p: 2,
                    display: { xs: 'flex', md: 'none' }
                }}
            >
                <MenuIcon sx={{ width: 24, height: 24 }} />
            </IconButton>
            {/* TODO: change to be communicty icon */}
            <CommunityHeader/>
            <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ width: 123 }}
            >
            {/* TODO: create a notification dropdown menu */}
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
            <UserAvatar />
            </Stack>
        </Toolbar>
        </MuiAppBar>
    );
};

export default NavBar;
