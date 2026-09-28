export type JobDataConfig = {
  provider: string;
  baseUrl?: string;
  apiKey?: string;
};

/**
 * Provider configuration stays server-side. The frontend never reads these
 * environment variables or receives the API key.
 */
export const jobDataConfig: JobDataConfig = {
  provider: process.env.JOB_DATA_PROVIDER ?? "demo",
  baseUrl: process.env.JOB_DATA_API_BASE_URL,
  apiKey: process.env.JOB_DATA_API_KEY,
};

export const hasRemoteProviderConfig = Boolean(
  jobDataConfig.provider !== "demo" &&
    jobDataConfig.baseUrl &&
    jobDataConfig.apiKey,
);