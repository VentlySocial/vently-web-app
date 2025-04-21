"use client";
/*
    Had to move to be a client component to avoid hydration errors
*/

import NavBar from "./Navbar";
import SideBar from "./Sidebar";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <NavBar />
            <div className="flex flex-row h-screen">
                <SideBar />
                <div className="flex-1">
                {children}
                </div>
            </div>
        </>
    );
}