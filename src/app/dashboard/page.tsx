'use client';

import { EventsMenubar } from '@/components/events-menubar';
import { StatsCards } from '@/components/stats-cards';
import { EventsGrid } from '@/components/events-grid';
import { useState } from 'react';

export default function DashboardPage() {

  const [activeTab, setActiveTab] = useState("Upcoming");

  return (
    <div className="container mx-auto px-6 py-8 flex flex-col items-center gap-8">
          <StatsCards />
          
          <div className="w-full max-w-[1232px] space-y-6">
            <EventsMenubar 
              activeTab={activeTab} 
              onTabChange={setActiveTab} 
            />
            <EventsGrid activeTab={activeTab} />
          </div>
        </div>
  );
} 