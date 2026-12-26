
import { useGetAllContactsInfiniteQuery } from "@/features/contact/contactApi";
import { useMemo } from "react";


export const useContactInquiries = () => {
  const query = useGetAllContactsInfiniteQuery({
    limit: 10,
  });

  const contacts = useMemo(
    () =>
      query.data?.pages.flatMap(
        (page) => page.data.results
      ) ?? [],
    [query.data]
  );

  return {
    contacts,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,

    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  };
};
