export interface TicketTier {
    id: string;
    name: string;
    description: string;
    //Stored in cents, free if null
    price: number | null;
    //Unlimited capacity if null
    capacity: number | null;
    //Number of tickets remaining, null if unlimited
    number_remaining: number | null;
    sold: number
    sales_window: {
        //Date object will include day and time
        date: Date;
        //Duration in seconds
        duration: number;
        timezone: string;
    };
}