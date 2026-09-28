import type { Job } from "@workspace/api-zod";

export type CatalogJob = Omit<
  Job,
  "matchScore" | "hireChance" | "matchLabel" | "matchReasons" | "gaps"
>;

export type JobDataSearchParams = {
  role?: string;
  location?: string;
  jobType?: CatalogJob["employmentType"];
};

export interface JobDataProvider {
  readonly name: string;
  search(params: JobDataSearchParams): Promise<CatalogJob[]>;
}