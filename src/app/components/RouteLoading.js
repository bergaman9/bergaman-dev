import { SkeletonBlogCard, SkeletonPickCard, SkeletonProjectCard } from './Skeleton';

const CARD_SKELETONS = {
  blog: SkeletonBlogCard,
  pick: SkeletonPickCard,
  project: SkeletonProjectCard,
};

export default function RouteLoading({
  label = 'page',
  itemCount = 0,
  skeleton = 'project',
  gridClassName = 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6',
}) {
  const count = Number.isFinite(Number(itemCount)) ? Math.max(0, Math.min(48, Math.round(Number(itemCount)))) : 0;
  const CardSkeleton = CARD_SKELETONS[skeleton] || SkeletonProjectCard;

  return (
    <div className="page-container" role="status" aria-live="polite">
      <div className="page-content py-10">
        <div className="h-8 w-56 animate-pulse rounded bg-[#2e3d29]/60" />
        <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-[#2e3d29]/40" />
        <p className="sr-only">Loading {label}...</p>
        {count > 0 && (
          <div className={`${gridClassName} mt-10`} aria-hidden="true">
            {Array.from({ length: count }, (_, index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
