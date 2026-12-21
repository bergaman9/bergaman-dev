import RouteLoading from '@/app/components/RouteLoading';

// The portfolio list is unbounded on the server, so the route shell shows a
// first-screen approximation (two rows of project cards). The client refines
// this with the last remembered count once data arrives.
const FALLBACK_ITEM_COUNT = 6;

export default function Loading() {
  return <RouteLoading label="work" itemCount={FALLBACK_ITEM_COUNT} skeleton="project" />;
}
