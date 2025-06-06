import { DollarSign, Mail } from "lucide-react";
import { Card, CardContent, CardHeader } from "./ui/card";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  icon?: React.ReactNode;
}

function StatCard({ title, value, change, icon }: StatCardProps) {
  const isPositive = change.startsWith('+');
  
  return (
    <Card className="bg-neutral-900 border-[rgba(255,255,255,0.01)] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <h3 className="text-neutral-50 text-sm font-medium">{title}</h3>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-neutral-50 mb-1">{value}</div>
        <p className={`text-xs ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
          {change}
        </p>
      </CardContent>
    </Card>
  );
}

export function StatsCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-[1232px]">
      <StatCard
        title="Revenue"
        value="$2,131,86"
        change="+20% from last month"
        icon={<DollarSign className="size-4 text-neutral-400" />}
      />
      <StatCard
        title="Pending Payout"
        value="$7,411"
        change="+10% from last month"
      />
      <StatCard
        title="RSVPs"
        value="2401"
        change="-201 from last month"
        icon={<Mail className="size-4 text-neutral-400" />}
      />
    </div>
  );
}