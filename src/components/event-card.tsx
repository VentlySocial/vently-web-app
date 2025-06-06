import { Calendar, Clock } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Progress } from "./ui/progress";

interface EventCardProps {
  title: string;
  date: string;
  time: string;
  image: string;
  guestCount: number;
  maxGuests: number;
  remainingSeats: number;
  revenue: string;
  pendingPayout: string;
}

export function EventCard({
  title,
  date,
  time,
  image,
  guestCount,
  maxGuests,
  remainingSeats,
  revenue,
  pendingPayout
}: EventCardProps) {
  const progressValue = (guestCount / maxGuests) * 100;

  return (
    <Card className="bg-neutral-900 border-[rgba(255,255,255,0.01)] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] w-[290px] h-[683px] overflow-hidden">
      <div 
        className="aspect-[1200/1800] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${image})` }}
      />
      
      <CardContent className="p-6 flex flex-col gap-3">
        {/* Event Title */}
        <div>
          <h3 className="text-xl font-semibold text-neutral-50 mb-1.5 leading-none">
            {title}
          </h3>
          
          {/* Date and Time */}
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <div className="flex items-center gap-2">
              <Calendar className="size-4" strokeWidth={1.5} />
              <span>{date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="size-4" strokeWidth={1.5} />
              <span>{time}</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-white/10 w-full" />

        {/* Guest Count and Progress */}
        <div className="space-y-1.5">
          <h4 className="text-base font-semibold text-neutral-50">
            {guestCount} Guests
          </h4>
          <Progress 
            value={progressValue} 
            className="h-2 bg-[#0a0a0acc]"
          />
          <p className="text-sm text-neutral-400">
            {remainingSeats} seats remaining
          </p>
        </div>

        {/* Revenue Stats */}
        <div className="flex gap-3">
          <div className="flex-1">
            <p className="text-sm text-neutral-400 mb-1">Revenue</p>
            <p className="text-base font-semibold text-neutral-200">{revenue}</p>
          </div>
          <div className="flex-1">
            <p className="text-sm text-neutral-400 mb-1">Pending Payout</p>
            <p className="text-base font-semibold text-neutral-200">{pendingPayout}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}