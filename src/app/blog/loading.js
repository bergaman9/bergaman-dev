import { SkeletonBlogCard, SkeletonBox } from '@/app/components/Skeleton';

// First-page limit shared with BlogPageClient (postsPerPage) and
// getInitialPublicPosts() in lib/publicContent.js.
const FIRST_PAGE_LIMIT = 9;

export default function Loading() {
  return (
    <div className="page-content py-10" aria-busy="true" aria-label="Loading writing">
      <div className="mb-8 max-w-xl"><SkeletonBox className="mb-3 h-10 w-40" /><SkeletonBox className="h-5 w-full" /></div>
      <div className="mb-10 grid max-w-xl grid-cols-2 gap-4"><SkeletonBox className="h-20 w-full" /><SkeletonBox className="h-20 w-full" /></div>
      <div className="mb-8 grid gap-4 rounded-xl border border-[#3e503e]/30 bg-[#2e3d29]/20 p-5 md:grid-cols-[1fr_16rem]"><SkeletonBox className="h-14 w-full" /><SkeletonBox className="h-14 w-full" /></div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: FIRST_PAGE_LIMIT }, (_, index) => <SkeletonBlogCard key={index} />)}</div>
    </div>
  );
}
