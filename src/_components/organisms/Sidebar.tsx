'use client';

import EmailIcon from "@mui/icons-material/Email";
import EventIcon from "@mui/icons-material/Event";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import HelpIcon from "@mui/icons-material/Help";
import SettingsIcon from "@mui/icons-material/Settings";
import {
    Box,
    Collapse,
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

    //TODO: change to take in JSON describing structure and make it adaptable, add in json to core/entities/models?
    const [expanded, setExpanded] = useState({
        members: false,
        events: false,
        contacts: false,
    });
    //TODO: add selected state as we add more items to to the sidebar
    const [selected, setSelected] = useState("");

    const menuItems = [
        // { text: "Dashboard", icon: <HomeIcon />, expandable: false },
        // {
        //     text: "Members",
        //     icon: <PersonIcon />,
        //     expandable: true,
        //     section: "members",
        // },
        {
            text: "Events",
            icon: <EventIcon />,
            expandable: true,
            section: "events",
        },
        {
            text: "Contacts",
            icon: <EmailIcon />,
            expandable: true,
            section: "contacts",
        },
        // { text: "Reports", icon: <AssessmentIcon />, expandable: false },
    ];

    const bottomMenuItems = [
        { text: "Help", icon: <HelpIcon /> },
        { text: "Settings", icon: <SettingsIcon /> },
    ];

    const handleToggle = (section: string) => {
        // TODO: do we want to have only one submenu open at a time?
        // setExpanded(setOnlyOneTrue(expanded, section));
        setExpanded((prev) => ({
        ...prev,
        [section]: !prev[section as keyof typeof prev],
        }));
    };

    const expandedItems = (item: string) => {
        return (
            <Collapse in={expanded[item as keyof typeof expanded]} timeout="auto">
                <List disablePadding>
                    {/* TODO: add more dropdown items */}
                    {((expanded.members && item === "members") || (expanded.events && item === "events") || (expanded.contacts && item === "contacts")) && (
                        <ListItem>
                            <ListItemButton 
                                selected={selected === item + "Manage"}
                                id={item + "Manage"}
                                sx={{ 
                                    pl: 2, 
                                    py: 1, 
                                    ml: 5,
                                    borderRadius: 2,
                                    "&:hover": {
                                        bgcolor: "action.hover",
                                    },
                                    "&:selected": {
                                        bgcolor: "action.selected",
                                    }
                                }}
                                //TODO: change to navigate to the correct page
                                onClick={() => {
                                    setSelected(item + "Manage");
                                }}
                            >
                                <ListItemText
                                    primary="Manage"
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
                </List>
            </Collapse>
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
                    <React.Fragment key={item.text}>
                        <ListItem key={item.text} disablePadding>
                            <ListItemButton
                                sx={{ px: 2, py: 1, borderRadius: 2 }}
                            >
                                <ListItemIcon sx={{ minWidth: 56 }}>{item.icon}</ListItemIcon>
                                <ListItemText
                                    disableTypography
                                    primary={<Typography variant="h6" component="div" color="primary.white">{item.text}</Typography> }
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
                        </ListItem>
                        {(expandedItems(item.section!))}
                    </React.Fragment>
                ))}
            </List>

            <Box sx={{ display: "flex", flexDirection: "column" }}>
            <List disablePadding>
                {bottomMenuItems.map((item) => (
                <ListItem key={item.text} disablePadding>
                    <ListItemButton sx={{ px: 2, py: 1, borderRadius: 2 }}>
                        <ListItemIcon sx={{ minWidth: 56 }}>{item.icon}</ListItemIcon>
                        <ListItemText
                            primary={item.text}
                            slotProps={{
                                primary: {
                                    variant: "body1",
                                    color: "text.primary",
                                    fontWeight: 700,
                                    sx: { fontWeight: 'bold' }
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
