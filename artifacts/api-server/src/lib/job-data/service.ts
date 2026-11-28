import { logger } from "../logger";
import { hasRemoteProviderConfig, jobDataConfig } from "./config";
import { DemoFallbackJobDataProvider, ConfiguredJobDataProvider } from "./provider";
import type { CatalogJob, JobDataSearchParams } from "./types";

export type JobDataSearchOutcome = {
  jobs: CatalogJob[];
  provider: string;
  fallback: boolean;
  message: string;
};

export async function searchJobData(
  params: JobDataSearchParams,
  fallbackJobs: readonly CatalogJob[],
): Promise<JobDataSearchOutcome> {
  console.log("[JobMatch] Backend search called:", {
  provider: jobDataConfig.provider,
  configured: hasRemoteProviderConfig,
  role: params.role,
  location: params.location,
});
  const fallbackProvider = new DemoFallbackJobDataProvider(fallbackJobs);

  if (!hasRemoteProviderConfig) {
    return {
      jobs: await fallbackProvider.search(params),
      provider: fallbackProvider.name,
      fallback: true,
      message:
        "No real job-data provider is configured yet. Showing the demo fallback.",
    };
  }

  try {
    const provider = new ConfiguredJobDataProvider(jobDataConfig);
    const jobs = await provider.search(params);
    if (jobs.length > 0) {
      return {
        jobs,
        provider: provider.name,
        fallback: false,
        message: "Results returned by TheirStack.",
      };
    }

    return {
      jobs: await fallbackProvider.search(params),
      provider: provider.name,
      fallback: true,
      message:
        "TheirStack returned no matching openings. Showing the demo fallback.",
    };
  } catch (error) {
    logger.warn(
      {
        provider: jobDataConfig.provider,
        error: error instanceof Error ? error.message : "Unknown provider error",
      },
      "Job-data provider unavailable; using demo fallback",
    );
    return {
      jobs: await fallbackProvider.search(params),
      provider: fallbackProvider.name,
      fallback: true,
      message:
        "TheirStack is temporarily unavailable. Showing the demo fallback.",
    };
  }
}