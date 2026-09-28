import { Router, type IRouter } from "express";
import {
  SearchLiveJobsQueryParams,
  SearchLiveJobsResponse,
  type JobSearchInput,
} from "@workspace/api-zod";
import { searchJobData } from "../lib/job-data/service";
import { jobCatalog } from "./job-data";
import { scoreJob } from "./jobs";

const router: IRouter = Router();

router.get("/jobs/live-search", async (req, res): Promise<void> => {
  const parsed = SearchLiveJobsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Please check the live search parameters." });
    return;
  }

  const outcome = await searchJobData(parsed.data, jobCatalog);
  const matchInput: JobSearchInput = {
    query: parsed.data.role,
    location: parsed.data.location,
    workMode: "any",
    experienceLevel: "any",
    sort: "best-match",
  };
  const jobs = outcome.jobs
    .map((job) => scoreJob(job, matchInput))
    .sort((a, b) => b.matchScore - a.matchScore);

  res.json(
    SearchLiveJobsResponse.parse({
      jobs,
      total: jobs.length,
      provider: outcome.provider,
      fallback: outcome.fallback,
      message: outcome.message,
    }),
  );
});

export default router;