
import { useCallback, useEffect, useRef } from "react";

interface UseInfiniteScrollProps {
  loadMore: () => void;
  hasMore: boolean;
  isFetching: boolean;
}

export default function useInfiniteScroll({
  loadMore,
  hasMore,
  isFetching,
}: UseInfiniteScrollProps) {
  const observerRef = useRef<HTMLDivElement>(null);

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0]?.isIntersecting) {
        loadMore();
      }
    },
    [loadMore],
  );

  useEffect(() => {
    const element = observerRef.current;

    if (!element || !hasMore || isFetching) return;

    const observer = new IntersectionObserver(
      handleIntersection,
      {
        root: null,
        rootMargin: "200px",
        threshold: 0,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [handleIntersection, hasMore, isFetching]);

  return observerRef;
}
