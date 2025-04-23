"use client";
/*
    Had to move to be a client component to avoid hydration errors
*/

import NavBar from "../organisms/Navbar";
import SideBar from "../organisms/Sidebar";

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