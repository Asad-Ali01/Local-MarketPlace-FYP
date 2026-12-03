import { useGetOpenJobsInfiniteQuery } from "@/features/job/jobApi";

export default function useOpenJobs() {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useGetOpenJobsInfiniteQuery({
    limit: 10,
  });

  const jobs = data?.pages.flatMap(
    (page) => page.data.results,
  ) ?? [];

  return {
    jobs,
    hasMore: hasNextPage,
    isLoading,
    isFetching,
    isError,
    isFetchingNextPage,
    loadMore: fetchNextPage,
    refetch,
  };
}