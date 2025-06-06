import { EventCard } from "./event-card";

const upcomingEvents = [
  {
    id: 1,
    title: "SET with Hernan Cattaneo (Sudbeat) 4 Hour Extended Set",
    date: "Thursday",
    time: "6:00 PM",
    image: "",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$10421.92",
    pendingPayout: "$402.89"
  },
  {
    id: 2,
    title: "ChaseWest",
    date: "Friday",
    time: "22:00 PM",
    image: "",
    guestCount: 475,
    maxGuests: 585,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99"
  },
  {
    id: 3,
    title: "DTE X 30 years of Sonic Groove: Adam X, Mike Parker, Annika Wolfe",
    date: "Thursday",
    time: "6:00 PM",
    image: "",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99"
  },
  {
    id: 4,
    title: "Cocktail Party",
    date: "Thursday",
    time: "6:00 PM",
    image: "",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99"
  },
  {
    id: 5,
    title: "Sander Van Doorn",
    date: "Thursday",
    time: "6:00 PM",
    image: "",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99"
  },
  {
    id: 6,
    title: "Piezo & Buckley PRESENTED BY Public Works, Pixie Pop & Garage Access",
    date: "Friday",
    time: "22:00 PM",
    image: "",
    guestCount: 475,
    maxGuests: 585,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99"
  },
  {
    id: 7,
    title: "DTE X 30 years of Sonic Groove: Adam X, Mike Parker, Annika Wolfe",
    date: "Thursday",
    time: "6:00 PM",
    image: "",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99"
  },
  {
    id: 8,
    title: "DJ Spinna presents Soul Slam",
    date: "Thursday",
    time: "6:00 PM",
    image: "",
    guestCount: 320,
    maxGuests: 430,
    remainingSeats: 110,
    revenue: "$523.92",
    pendingPayout: "$102.99"
  }
];

interface EventsGridProps {
  activeTab: string;
}

export function EventsGrid({ activeTab }: EventsGridProps) {
  const events = activeTab === 'Upcoming' ? upcomingEvents : [];

  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-400">
        <p>No {activeTab.toLowerCase()} events found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-[1232px]">
      {Array.from({ length: Math.ceil(events.length / 4) }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {events.slice(rowIndex * 4, (rowIndex + 1) * 4).map((event) => (
            <EventCard key={event.id} {...event} />
          ))}
        </div>
      ))}
    </div>
  );
}