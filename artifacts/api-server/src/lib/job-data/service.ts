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
    return {
      jobs: await provider.search(params),
      provider: provider.name,
      fallback: false,
      message: "Results returned by the configured job-data provider.",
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
        "The configured job-data provider is not ready yet. Showing the demo fallback.",
    };
  }
}