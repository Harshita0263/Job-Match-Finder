export type JobDataConfig = {
  provider: string;
};

/**
 * Provider selection stays server-side. TheirStack credentials are supplied
 * by the Replit connector and are never exposed to the frontend.
 */
export const jobDataConfig: JobDataConfig = {
  provider: process.env.JOB_DATA_PROVIDER ?? "theirstack",
};

export const hasRemoteProviderConfig = jobDataConfig.provider !== "demo";