'use client';

import AssessmentIcon from "@mui/icons-material/Assessment";
import EmailIcon from "@mui/icons-material/Email";
import EventIcon from "@mui/icons-material/Event";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import HelpIcon from "@mui/icons-material/Help";
import HomeIcon from "@mui/icons-material/Home";
import PersonIcon from "@mui/icons-material/Person";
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

const SideBar = () => {
    const [expanded, setExpanded] = useState({
        members: false,
        events: false,
        communications: false,
    });

    const handleToggle = (section: string) => {
        // TODO: do we want to have only one submenu open at a time?
        // setExpanded(setOnlyOneTrue(expanded, section));
        setExpanded((prev) => ({
        ...prev,
        [section]: !prev[section as keyof typeof prev],
        }));
    };

    const setOnlyOneTrue = (obj: any, keyToSetTrue: string) => {
        // Create a new object with all keys set to false
        const result = {
        members: false,
        events: false,
        communications: false,
        };
        
        // Set the specified key to true
        result[keyToSetTrue as keyof typeof result] = true;
        
        return result;
    };

    const menuItems = [
        { text: "Dashboard", icon: <HomeIcon />, expandable: false },
        {
            text: "Members",
            icon: <PersonIcon />,
            expandable: true,
            section: "members",
        },
        {
        text: "Events",
        icon: <EventIcon />,
        expandable: true,
        section: "events",
        },
        {
        text: "Communications",
        icon: <EmailIcon />,
        expandable: true,
        section: "communications",
        },
        { text: "Reports", icon: <AssessmentIcon />, expandable: false },
    ];

    const bottomMenuItems = [
        { text: "Help", icon: <HelpIcon /> },
        { text: "Settings", icon: <SettingsIcon /> },
    ];

    const expandedItems = (item: string) => {
        return (
        <List disablePadding>
            {item === "members" || item === "communications" && (
            <ListItem
                sx={{ px: 2, py: 1 }}
            >
                <ListItemButton>
                <ListItemText
                    primary="Overview"
                    slotProps={{
                    primary: {
                        variant: "body2",
                        color: "text.primary",
                    }
                    }}
                />
                </ListItemButton>
            </ListItem>
            )}
            {item === "members" || item === "events" && (
            <ListItem
                sx={{ px: 2, py: 1 }}
            >
                <ListItemButton>
                <ListItemText
                    primary="Manage"
                    slotProps={{
                    primary: {
                        variant: "body2",
                        color: "text.primary",
                        fontWeight: "bold",
                    }
                    }}
                />
                </ListItemButton>
            </ListItem>
            )}
        </List>
        )
    }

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
            bgcolor: "background.paper",
            }}
        >
            <List disablePadding>
            {menuItems.map((item) => (
                <ListItem key={item.text} disablePadding>
                <ListItemButton
                    sx={{ px: 2, py: 1 }}
                >
                    <ListItemIcon sx={{ minWidth: 56 }}>{item.icon}</ListItemIcon>
                    <ListItemText
                    primary={item.text}
                    slotProps={{
                        primary: {
                        variant: "body1",
                        color: "text.primary",
                        fontWeight: "bold",
                        },
                    }}
                    />
                    {item.expandable && (
                    <ExpandMoreIcon
                        sx={{
                        transform: expanded[item.section as keyof typeof expanded]
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                        transition: "transform 0.3s",
                        }}
                        onClick={(e) => {
                        e.stopPropagation();
                        handleToggle(item.section!);
                        }}
                    />
                    )}
                </ListItemButton>
                {/* TODO: add onclick functionality */}
                {expandedItems(item.section!)}
                </ListItem>
            ))}
            </List>

            <Box sx={{ display: "flex", flexDirection: "column" }}>
            <List disablePadding>
                {bottomMenuItems.map((item) => (
                <ListItem key={item.text} disablePadding>
                    <ListItemButton sx={{ px: 2, py: 1 }}>
                    <ListItemIcon sx={{ minWidth: 56 }}>{item.icon}</ListItemIcon>
                    <ListItemText
                        primary={item.text}
                        slotProps={{
                        primary: {
                            variant: "body1",
                            color: "text.primary",
                            fontWeight: "bold",
                        },
                        }}
                    />
                    </ListItemButton>
                    {/* TODO: add onclick functionality */}
                </ListItem>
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
