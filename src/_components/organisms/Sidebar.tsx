'use client';

import EmailIcon from "@mui/icons-material/Email";
import EventIcon from "@mui/icons-material/Event";
import HelpIcon from "@mui/icons-material/Help";
import SettingsIcon from "@mui/icons-material/Settings";
import {
    Box,
    Divider,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Paper,
    Typography,
} from "@mui/material";
import React, { useState } from "react";
import MenuNode, { MenuItem } from "../molecules/MenuNode";

const SideBar = () => {

    //TODO: add selected state as we add more items to to the sidebar
    const [selected, setSelected] = useState("/events/manage");

    const menuItems = [
        {
            text: "Events",
            icon: <EventIcon />,
            path: "/events",
            children: [
                {
                    text: "Manage",
                    path: "/events/manage",
                },
                
            ]
        },
        {
            text: "Contacts",
            icon: <EmailIcon />,
            path: "/contacts",
            children: [
                {
                    text: "Manage",
                    path: "/contacts/manage",
                },
            ]
        },
    ] as MenuItem[];

    const bottomMenuItems = [
        { text: "Help", icon: <HelpIcon />, path: "/help" },
        { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
    ] as MenuItem[];


    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                width: 345,
                height: "100%",
            }}
        >
        <Paper
            elevation={1}
            sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                height: "100%",
                padding: 2.5,
                bgcolor: "background.paperElevation1",
            }}
        >
            <List disablePadding>
                {menuItems.map((item) => (
                    <MenuNode key={item.path} item={item} selected={selected} setSelected={setSelected} />
                ))}
            </List>

            <Box sx={{ display: "flex", flexDirection: "column" }}>
            <List disablePadding>
                {bottomMenuItems.map((item) => (
                    <MenuNode 
                        key={item.text} 
                        item={item} 
                        selected={selected} 
                        setSelected={setSelected} 
                        sxProps={{ ml: 0 }}
                    />
                ))}
            </List>
                <Box
                    sx={{
                    height: 69,
                    padding: 2,
                    display: "flex",
                    flexDirection: "column",
                    }}
                >
                    <Divider sx={{ width: "100%", mb: 1 }} />
                        <Typography variant="caption" color="text.secondary">
                            © 2025 Vently. All rights reserved.
                        </Typography>
                </Box>
            </Box>
        </Paper>
        </Box>
    );
};

export default SideBar;
