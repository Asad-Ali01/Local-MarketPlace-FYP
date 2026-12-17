import { SearchX, ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { motion } from "framer-motion";

import { useGetJobRecommendationsQuery } from "@/features/recommendation/recommendationApi";
import GigList from "../gig/giglisting/GigList";


function JobRecommendations() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError } =
    useGetJobRecommendationsQuery(jobId!, {
      skip: !jobId,
    });

  const recommendations = data?.data.recommendations ?? [];
  const job = data?.data.job;

  if (isLoading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 w-64 rounded-lg bg-muted" />
          <div className="mt-3 h-4 w-96 max-w-full rounded bg-muted" />
        </div>

        <div className="mt-10 space-y-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-2xl border bg-muted"
            />
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <SearchX className="mx-auto h-10 w-10 text-destructive" />

        <h1 className="mt-5 text-xl font-semibold">
          Unable to load recommendations
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong while finding suitable services.
        </p>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <motion.header
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button
            onClick={() => navigate(-1)}
            className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <p className="text-sm font-medium text-purple-600">
            Personalized recommendations
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            Recommended Services
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Services matching your job requirements
            {job?.title ? ` for "${job.title}"` : ""}.
          </p>

          <div className="mt-5 rounded-xl border bg-card px-4 py-2.5 text-sm text-muted-foreground inline-block">
            <span className="font-semibold text-foreground">
              {recommendations.length}
            </span>{" "}
            recommendations found
          </div>
        </motion.header>

        <div className="my-8 border-t" />

        {recommendations.length > 0 ? (
          <GigList gigs={recommendations} />
        ) : (
          <div className="py-20 text-center">
            <SearchX className="mx-auto h-10 w-10 text-muted-foreground" />

            <h2 className="mt-5 text-xl font-semibold">
              No recommendations found
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              We couldn't find suitable services for this job right now.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default JobRecommendations;