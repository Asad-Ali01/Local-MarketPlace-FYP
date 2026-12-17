
import { Alert, Empty, Spin } from 'antd';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';

import JobList from '@/components/job/JobList';
import JobListSkeleton from '@/components/job/JobListSkeleton';
import { Button } from '@/components/ui/button';
import { useGetGigRecommendationsQuery } from '@/features/recommendation/recommendationApi';

export default function GigRecommendation() {
  const { gigId } = useParams<{ gigId: string }>();
  const navigate = useNavigate();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetGigRecommendationsQuery(gigId!, {
    skip: !gigId,
  });

  const result = data?.data;
  const jobs = result?.recommendations ?? [];

  if (isLoading) {
    return <JobListSkeleton />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Alert
          type="error"
          showIcon
          title="Unable to load recommended jobs"
          description="Please try again."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate('/provider/gigs')}
            className="mb-5"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to My Gigs
          </Button>

          <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
            <Sparkles size={17} />
            AI-powered recommendations
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Recommended Jobs
          </h1>

          <p className="mt-2 text-gray-500">
            Jobs recommended for your Gig:
            {' '}
            <span className="font-semibold text-gray-800">
              {result?.gig.title}
            </span>
          </p>
        </div>

        {/* Recommendation count */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            {result?.totalRecommendations ?? 0}{' '}
            {result?.totalRecommendations === 1 ? 'job' : 'jobs'} recommended
          </p>

          {isFetching && (
            <Spin size="small" />
          )}
        </div>

        {/* Recommended jobs */}
        {jobs.length === 0 ? (
          <div className="rounded-2xl bg-white py-16">
            <Empty
              description="No recommended jobs found for this Gig yet"
            />
          </div>
        ) : (
          <JobList jobs={jobs} />
        )}
      </div>
    </main>
  );
}
