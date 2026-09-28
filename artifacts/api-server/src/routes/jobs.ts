import { Router, type IRouter } from "express";
import {
  GetJobParams,
  GetJobResponse,
  SearchJobsBody,
  SearchJobsResponse,
  ListJobSourcesResponse,
  type JobSearchInput,
} from "@workspace/api-zod";
import { jobCatalog, jobSources, type CatalogJob } from "./job-data";

const router: IRouter = Router();

const normalize = (value: string) => value.trim().toLowerCase();
const tokens = (values: string[]) =>
  values
    .flatMap((value) => normalize(value).split(/[\s,./+-]+/))
    .filter((value) => value.length > 1);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value)));

export function scoreJob(job: CatalogJob, input: JobSearchInput) {
  const searchTerms = tokens([
    input.query ?? "",
    ...(input.interests ?? []),
    ...(input.skills ?? []),
  ]);
  const jobTerms = tokens([job.title, job.company, job.description, ...job.skills]);
  const userSkills = tokens(input.skills ?? []);
  const matchedSkills = job.skills.filter((skill) =>
    userSkills.some(
      (userSkill) =>
        normalize(skill).includes(userSkill) || userSkill.includes(normalize(skill)),
    ),
  );
  const matchedSearchTerms = searchTerms.filter((term) =>
    jobTerms.some((jobTerm) => jobTerm.includes(term) || term.includes(jobTerm)),
  );
  const skillScore = userSkills.length
    ? (matchedSkills.length / Math.max(job.skills.length, 1)) * 60
    : 28;
  const interestScore = searchTerms.length
    ? Math.min(15, (matchedSearchTerms.length / searchTerms.length) * 15)
    : 8;
  const experienceScore = getExperienceScore(job, input.experienceYears);
  const locationScore = getLocationScore(job, input.location);
  const matchScore = clamp(skillScore + interestScore + experienceScore + locationScore, 18, 97);
  const hireChance = clamp(
    matchScore + (matchedSkills.length >= 3 ? 4 : 0) - (job.experienceLevel === "senior" ? 4 : 0),
    12,
    94,
  );
  const gaps = job.skills.filter((skill) => !matchedSkills.includes(skill)).slice(0, 3);
  const matchReasons = [
    matchedSkills.length
      ? `${matchedSkills.length} of ${job.skills.length} core skills line up`
      : "Add skills to get a more personalized estimate",
    input.location && locationScore >= 7
      ? "Location and work preference are a fit"
      : input.location
        ? "Location fit can be improved with a preference update"
        : "Work setup is open to your search",
    experienceScore >= 10
      ? "Experience level is in the target range"
      : "This role may stretch your current experience",
  ];
  const matchLabel =
    matchScore >= 78 ? "strong" : matchScore >= 62 ? "good" : matchScore >= 45 ? "fair" : "stretch";

  return {
    ...job,
    matchScore,
    hireChance,
    matchLabel,
    matchReasons,
    gaps,
  } as const;
}

function getExperienceScore(job: CatalogJob, years?: number) {
  if (years === undefined) return 10;
  const ranges: Record<CatalogJob["experienceLevel"], [number, number]> = {
    internship: [0, 1],
    entry: [0, 3],
    mid: [2, 6],
    senior: [5, 12],
    lead: [8, 20],
  };
  const [min, max] = ranges[job.experienceLevel];
  if (years >= min && years <= max) return 15;
  if (years < min) return 7;
  return 11;
}

function getLocationScore(job: CatalogJob, location?: string) {
  if (!location?.trim()) return 7;
  const requested = normalize(location);
  if (job.workMode === "remote") return 10;
  return normalize(job.location).includes(requested) || requested.includes(normalize(job.location).split(",")[0])
    ? 10
    : 3;
}

router.post("/jobs/search", (req, res) => {
  const parsed = SearchJobsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please check your search preferences and try again." });
    return;
  }

  const input = parsed.data;
  let filtered = jobCatalog.filter((job) => {
    const query = normalize(input.query ?? "");
    const queryMatches =
      !query ||
      [job.title, job.company, job.description, ...job.skills]
        .join(" ")
        .toLowerCase()
        .includes(query);
    const modeMatches = !input.workMode || input.workMode === "any" || job.workMode === input.workMode;
    const levelMatches =
      !input.experienceLevel || input.experienceLevel === "any" || job.experienceLevel === input.experienceLevel;
    const sourceMatches = !input.sources?.length || input.sources.includes(job.source);
    const salaryMatches = !input.minSalary || job.salaryMax >= input.minSalary;
    return queryMatches && modeMatches && levelMatches && sourceMatches && salaryMatches;
  });

  let jobs = filtered.map((job) => scoreJob(job, input));
  if (input.sort === "newest") jobs = jobs.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
  else if (input.sort === "salary-high") jobs = jobs.sort((a, b) => b.salaryMax - a.salaryMax);
  else jobs = jobs.sort((a, b) => b.matchScore - a.matchScore);

  const sourceCounts = jobSources
    .map((source) => ({
      source: source.id,
      label: source.label,
      count: jobs.filter((job) => job.source === source.id).length,
    }))
    .filter((source) => source.count > 0);
  const data = SearchJobsResponse.parse({
    jobs,
    total: jobs.length,
    averageMatch: jobs.length ? Math.round(jobs.reduce((sum, job) => sum + job.matchScore, 0) / jobs.length) : 0,
    sourceCounts,
    searchedAt: new Date().toISOString(),
  });
  res.json(data);
});

router.get("/jobs/:id", (req, res) => {
  const parsed = GetJobParams.safeParse(req.params);
  const job = parsed.success ? jobCatalog.find((candidate) => candidate.id === parsed.data.id) : undefined;
  if (!job) {
    res.status(404).json({ error: "That job is no longer available." });
    return;
  }
  res.json(
    GetJobResponse.parse(
      scoreJob(job, {
        skills: [],
        interests: [],
        query: "",
        experienceYears: undefined,
        location: "",
        workMode: "any",
        experienceLevel: "any",
        sort: "best-match",
        sources: [],
        minSalary: 0,
      }),
    ),
  );
});

router.get("/sources", (_req, res) => {
  res.json(
    ListJobSourcesResponse.parse(
      jobSources.map((source) => ({
        ...source,
        openingCount: jobCatalog.filter((job) => job.source === source.id).length,
      })),
    ),
  );
});

export default router;