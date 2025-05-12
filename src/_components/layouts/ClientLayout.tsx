"use client";
import { useState } from "react";
/*
    Had to move to be a client component to avoid hydration errors
*/

import NavBar from "../organisms/Navbar";
import SideBar from "../organisms/Sidebar";
import { Box } from "@mui/material";

export default function ClientLayout({ children }: { children: React.ReactNode }) {

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                height: "100vh", /* Viewport height */
                overflow: "hidden", /* Prevent scrolling at layout level */
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
            }}
        >
            <NavBar />
            <div className="flex flex-row" style={{ flex: 1, overflow: "hidden" }}>
                <SideBar />
                <div className="flex-1" style={{ overflow: "auto" }}>
                {children}
                </div>
            </div>
        </Box>
    );
}