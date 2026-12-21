import RouteLoading from '@/app/components/RouteLoading';

// Matches the first-page limit served by getInitialPublicRecommendations().
const FIRST_PAGE_LIMIT = 24;

export default function Loading() {
  return (
    <RouteLoading
      label="picks"
      itemCount={FIRST_PAGE_LIMIT}
      skeleton="pick"
      gridClassName="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5"
    />
  );
}
