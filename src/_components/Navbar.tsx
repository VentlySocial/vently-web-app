"use client";

import MenuIcon from "@mui/icons-material/Menu";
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
            <Stack
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{ flexGrow: 1 }}
            >
            {/* TODO: change to be communicty icon */}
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

                <Typography variant="h6" component="div" color="primary.white">
                    Plunge Party
                </Typography>
            </Stack>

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

            {/* TODO: change to user avatar */}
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
