import { Bell } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Avatar,
  AvatarFallback,
} from "./ui/avatar";
import svgPaths from "./ui/svg";

function VentlyLogo() {
  return (
    <div className="relative shrink-0 size-[45px]">
      <div className="absolute h-[32.977px] left-[2.209px] top-[5.714px] w-[40.082px]">
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 41 33"
        >
          <path
            d={svgPaths.p366a3500}
            fill="url(#paint0_linear_1_6071)"
          />
          <defs>
            <linearGradient
              gradientUnits="userSpaceOnUse"
              id="paint0_linear_1_6071"
              x1="12.5971"
              x2="32.5542"
              y1="34.1221"
              y2="-0.246973"
            >
              <stop stopColor="#A546E1" />
              <stop offset="1" stopColor="#EA007A" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}

function NavItem({
  children,
  active = false,
}: {
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      className={`h-9 ${active ? "bg-zinc-800 text-neutral-50" : "text-neutral-400 hover:text-neutral-50"}`}
    >
      {children}
    </Button>
  );
}

export function Navbar() {
  return (
    <div className="bg-neutral-950 w-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          <VentlyLogo />

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="size-9 rounded-lg"
              >
                <Bell
                  className="size-[22px] text-neutral-50"
                  strokeWidth={1.33}
                />
              </Button>
              <Badge className="absolute -top-1 -right-1 size-4 p-0 flex items-center justify-center bg-violet-600 hover:bg-violet-600 text-neutral-900 text-[9px]">
                2
              </Badge>
            </div>

            {/* Avatar */}
            <Avatar className="size-10">
              <AvatarFallback>U</AvatarFallback>
            </Avatar>

            {/* Navigation */}
            <div className="bg-[#101010] rounded-xl px-1.5 py-1 flex items-center gap-1">
              <NavItem active>Events</NavItem>
              <NavItem>Marketing</NavItem>
              <NavItem>Analytics</NavItem>
              <NavItem>Settings</NavItem>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}