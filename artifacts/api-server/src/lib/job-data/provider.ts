import type { CatalogJob, JobDataProvider, JobDataSearchParams } from "./types";
import type { JobDataConfig } from "./config";

const normalize = (value: string) => value.trim().toLowerCase();
const titleCase = (value: string) =>
  value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const companyInitials = (company: string) =>
  company
    .split(/[\s.&]+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const toEmploymentType = (
  value: unknown,
): CatalogJob["employmentType"] => {
  const status = normalize(String(value ?? ""));
  if (status === "part_time") return "part-time";
  if (status === "contract" || status === "temporary") return "contract";
  if (status === "internship") return "internship";
  return "full-time";
};

const toExperienceLevel = (
  value: unknown,
): CatalogJob["experienceLevel"] => {
  const seniority = normalize(String(value ?? ""));
  if (seniority.includes("intern")) return "internship";
  if (seniority.includes("entry") || seniority.includes("junior")) return "entry";
  if (seniority.includes("lead") || seniority.includes("director")) return "lead";
  if (seniority.includes("senior") || seniority.includes("executive")) return "senior";
  return "mid";
};

const toPostedDaysAgo = (value: unknown) => {
  if (typeof value !== "string") return 0;
  const postedAt = Date.parse(value);
  if (Number.isNaN(postedAt)) return 0;
  return Math.max(0, Math.floor((Date.now() - postedAt) / 86_400_000));
};

type TheirStackJob = {
  id?: string | number;
  job_title?: string;
  company?: string;
  company_object?: { name?: string };
  location?: string;
  long_location?: string;
  short_location?: string;
  remote?: boolean;
  hybrid?: boolean;
  seniority?: string;
  min_annual_salary?: number | null;
  max_annual_salary?: number | null;
  salary_currency?: string | null;
  url?: string;
  final_url?: string | null;
  source_url?: string | null;
  date_posted?: string | null;
  employment_statuses?: string[];
  description?: string | null;
  technology_slugs?: string[];
  keyword_slugs?: string[];
};

type TheirStackSearchResponse = {
  data?: TheirStackJob[];
};

const knownJobSources = [
  {
    id: "linkedin",
    label: "LinkedIn",
    matches: (host: string) => host === "linkedin.com" || host.endsWith(".linkedin.com"),
  },
  {
    id: "indeed",
    label: "Indeed",
    matches: (host: string) => host.split(".").includes("indeed"),
  },
  {
    id: "glassdoor",
    label: "Glassdoor",
    matches: (host: string) => host.split(".").includes("glassdoor"),
  },
  {
    id: "naukri",
    label: "Naukri",
    matches: (host: string) => host === "naukri.com" || host.endsWith(".naukri.com"),
  },
  {
    id: "wellfound",
    label: "Wellfound",
    matches: (host: string) =>
      host === "wellfound.com" ||
      host.endsWith(".wellfound.com") ||
      host === "angel.co" ||
      host.endsWith(".angel.co"),
  },
  {
    id: "ziprecruiter",
    label: "ZipRecruiter",
    matches: (host: string) => host === "ziprecruiter.com" || host.endsWith(".ziprecruiter.com"),
  },
  {
    id: "monster",
    label: "Monster",
    matches: (host: string) => host === "monster.com" || host.endsWith(".monster.com"),
  },
  {
    id: "greenhouse",
    label: "Greenhouse",
    matches: (host: string) => host === "greenhouse.io" || host.endsWith(".greenhouse.io"),
  },
  {
    id: "lever",
    label: "Lever",
    matches: (host: string) => host === "lever.co" || host.endsWith(".lever.co"),
  },
  {
    id: "ashby",
    label: "Ashby",
    matches: (host: string) => host === "ashbyhq.com" || host.endsWith(".ashbyhq.com"),
  },
] as const;

function getJobSource(sourceUrl: string) {
  if (!sourceUrl) return { source: "source-not-listed", sourceLabel: "Source not listed" };

  try {
    const hostname = new URL(sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
    const knownSource = knownJobSources.find((candidate) => candidate.matches(hostname));
    return knownSource
      ? { source: knownSource.id, sourceLabel: knownSource.label }
      : { source: hostname, sourceLabel: hostname };
  } catch {
    return { source: "source-not-listed", sourceLabel: "Source not listed" };
  }
}

function toCatalogJob(job: TheirStackJob): CatalogJob {
  const company = job.company || job.company_object?.name || "Company";
  const title = job.job_title || "Job opening";
  const sourceUrl = job.url || job.final_url || job.source_url || "";
  const source = getJobSource(sourceUrl);
  const skills = (job.technology_slugs?.length
    ? job.technology_slugs
    : job.keyword_slugs ?? []
  )
    .slice(0, 8)
    .map(titleCase);

  return {
    id: `theirstack-${String(job.id ?? `${company}-${title}`)}`,
    title,
    company,
    companyInitials: companyInitials(company),
    location:
      job.location || job.short_location || job.long_location || "Location not listed",
    workMode: job.remote ? "remote" : job.hybrid ? "hybrid" : "onsite",
    experienceLevel: toExperienceLevel(job.seniority),
    salaryMin: job.min_annual_salary ?? 0,
    salaryMax: job.max_annual_salary ?? job.min_annual_salary ?? 0,
    salaryCurrency: job.salary_currency || "USD",
    source: source.source,
    sourceLabel: source.sourceLabel,
    sourceUrl,
    postedDaysAgo: toPostedDaysAgo(job.date_posted),
    employmentType: toEmploymentType(job.employment_statuses?.[0]),
    description: job.description || title,
    skills: skills.length ? skills : ["See job description"],
  };
}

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

export class ConfiguredJobDataProvider implements JobDataProvider {
  readonly name: string;

  constructor(private readonly config: JobDataConfig) {
    this.name = config.provider;
  }

  async search(params: JobDataSearchParams): Promise<CatalogJob[]> {
    if (this.config.provider !== "theirstack") {
      throw new Error(
        `Unsupported job-data provider: ${this.config.provider}`,
      );
    }

  const apiKey = process.env.THEIRSTACK_API_KEY;

  if (!apiKey) {
    throw new Error(
      "THEIRSTACK_API_KEY is missing from environment variables",
    );
  }

  const response = await fetch(
    "https://api.theirstack.com/v1/jobs/search",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        job_title_or: params.role ? [params.role] : [],
        job_location_pattern_or: params.location
          ? [params.location]
          : [],
        employment_statuses_or: params.jobType
          ? [params.jobType.replace("-", "_")]
          : [],
        posted_at_max_age_days: 30,
        limit: 20,
        page: 0,
        order_by: [{ field: "date_posted", desc: true }],
      }),
    },
  );

  if (!response.ok) {
    const errorBody = await response.text();

    throw new Error(
      `TheirStack request failed with ${response.status}: ${errorBody.slice(0, 240)}`,
    );
  }

    const payload =
    (await response.json()) as TheirStackSearchResponse;

  return (payload.data ?? []).map(toCatalogJob);
  }
}
