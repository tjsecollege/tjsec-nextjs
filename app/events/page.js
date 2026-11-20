import EventsView from "./EventsView";
import { getEvents } from "@/lib/wordpress";

// Content is managed in WordPress: admin.tjsec.ac.in → Events
// (the same events feed the home page's "Upcoming Campus Events" cards and bar).
export default async function EventsPage() {
  const { upcoming, past } = await getEvents();
  return <EventsView upcoming={upcoming} past={past} />;
}
