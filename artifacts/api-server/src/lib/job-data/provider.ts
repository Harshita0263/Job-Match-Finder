import type { CatalogJob, JobDataProvider, JobDataSearchParams } from "./types";
import type { JobDataConfig } from "./config";

const normalize = (value: string) => value.trim().toLowerCase();

/**
 * Temporary fallback provider. It applies the same search contract that a
 * future external provider will receive, without scraping or network calls.
 */
export class DemoFallbackJobDataProvider implements JobDataProvider {
  readonly name = "demo-fallback";

  constructor(private readonly jobs: readonly CatalogJob[]) {}

  async search(params: JobDataSearchParams): Promise<CatalogJob[]> {
    const role = normalize(params.role ?? "");
    const location = normalize(params.location ?? "");

    return this.jobs.filter((job) => {
      const roleMatches =
        !role ||
        [job.title, job.company, job.description, ...job.skills]
          .join(" ")
          .toLowerCase()
          .includes(role);
      const locationMatches =
        !location || normalize(job.location).includes(location);
      const typeMatches = !params.jobType || job.employmentType === params.jobType;
      return roleMatches && locationMatches && typeMatches;
    });
  }
}

/**
 * Provider boundary for the future real job-data integration.
 *
 * This intentionally does not scrape websites. Replace this adapter with an
 * official provider/API client once a provider is selected and authorized.
 */
export class ConfiguredJobDataProvider implements JobDataProvider {
  readonly name: string;

  constructor(private readonly config: JobDataConfig) {
    this.name = config.provider;
  }

  async search(_params: JobDataSearchParams): Promise<CatalogJob[]> {
    throw new Error(
      `The ${this.config.provider} job-data adapter is not implemented yet`,
    );
  }
}