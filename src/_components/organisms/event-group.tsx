import { communityService, eventService } from '@/infrastructure/business-logic';
import { auth } from '../../app/auth';
import EventCard from '../molecules/event-card';

const EventGroup = async () => {
    const session = await auth();
    if (!session?.user) {
        return <div>Loading...</div>;
    }
    console.log(session);
    const user = session.user;
    if (!user.id) {
        console.error("User ID is not set");
        return <div>Loading...</div>;
    }
    const communities = await communityService.getCommunitiesByOwner(user.id!);
    if (communities.length === 0) {
        return <div>No communities found</div>;
    }
    const events = await eventService.getCommunityEvents(communities[0].id!);
    
    return (
        <div>
            {events.map((event) => (
                <EventCard key={event.id} event={event} />
            ))}
        </div>
    )
}

export default EventGroup;