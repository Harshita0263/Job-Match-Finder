import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, Check, Clock3, MapPin } from 'lucide-react';
import { Link } from 'wouter';
import { getSearchLiveJobsQueryKey, useSearchLiveJobs } from '@workspace/api-client-react';
import { AppHeader } from '@/components/jobmatch-ui';

type DemoJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: 'remote' | 'hybrid' | 'onsite';
  skills: string[];
};

const demoJobs: DemoJob[] = [
  {
    id: 'product-designer-freshworks',
    title: 'Product Designer',
    company: 'Freshworks',
    location: 'Bengaluru, India',
    workMode: 'hybrid',
    skills: ['Figma', 'User research', 'Prototyping', 'Design systems'],
  },
  {
    id: 'frontend-engineer-razorpay',
    title: 'Frontend Engineer',
    company: 'Razorpay',
    location: 'Bengaluru, India',
    workMode: 'hybrid',
    skills: ['React', 'TypeScript', 'JavaScript', 'Testing'],
  },
  {
    id: 'data-analyst-atlassian',
    title: 'Data Analyst, Growth',
    company: 'Atlassian',
    location: 'Remote — India',
    workMode: 'remote',
    skills: ['SQL', 'Python', 'Excel', 'Data visualization'],
  },
  {
    id: 'ux-researcher-zeta',
    title: 'UX Researcher',
    company: 'Zeta',
    location: 'Mumbai, India',
    workMode: 'onsite',
    skills: ['User research', 'Usability testing', 'Interviews', 'Product strategy'],
  },
  {
    id: 'content-strategist-curefit',
    title: 'Content Strategist',
    company: 'cult.fit',
    location: 'Delhi NCR, India',
    workMode: 'hybrid',
    skills: ['Content strategy', 'SEO', 'Copywriting', 'Social media'],
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function getMatchPercentage(job: DemoJob, inputs: string[]) {
  const terms = inputs
    .flatMap((value) => normalize(value).split(/[\s,./+-]+/))
    .filter((value) => value.length > 1);

  if (!terms.length) return 54;

  const searchableJob = [job.title, job.company, ...job.skills].map(normalize);
  const matchingTerms = terms.filter((term) =>
    searchableJob.some((value) => value.includes(term) || term.includes(value)),
  );
  const uniqueMatches = new Set(matchingTerms);
  return Math.min(98, Math.max(32, 42 + uniqueMatches.size * 9));
}

export default function JobResults() {
  const savedSearch = readSavedSearch();
  const inputs = [...savedSearch.skills, ...savedSearch.interests];
  const hasSavedSearch = Boolean(savedSearch.role || savedSearch.location || inputs.length);
  const liveSearchParams = {
    role: savedSearch.role || undefined,
    location: savedSearch.location || undefined,
  };
  const liveSearch = useSearchLiveJobs(liveSearchParams, {
    query: {
      queryKey: getSearchLiveJobsQueryKey(liveSearchParams),
      enabled: hasSavedSearch,
      staleTime: 5 * 60 * 1000,
    },
  });

const availableLiveJobs = liveSearch.data?.jobs ?? [];

const filteredLiveJobs =
  savedSearch.sourceFilterActive && savedSearch.selectedSources.length > 0
    ? availableLiveJobs.filter((job) =>
        savedSearch.selectedSources.includes(job.source)
      )
    : availableLiveJobs;

const showLiveJobs = Boolean(
  liveSearch.data &&
  !liveSearch.data.fallback &&
  availableLiveJobs.length > 0
);

  const jobs = showLiveJobs
    ? filteredLiveJobs.map((job) => ({
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        workMode: job.workMode,
        skills: job.skills,
        matchPercentage: Math.round(job.matchScore),
        isLive: true,
        sourceLabel: job.sourceLabel,
        sourceUrl: job.sourceUrl,
      }))
    : demoJobs.map((job) => ({
        ...job,
        matchPercentage: getMatchPercentage(job, inputs),
        isLive: false,
	sourceLabel: 'Demo',
        sourceUrl: '',
      }));

  return (
    <div className="job-shell noise min-h-[100dvh]">
      <AppHeader />
      <main className="mx-auto max-w-[1180px] px-5 pb-20 sm:px-8">
        <Link
          href="/"
          className="reveal inline-flex items-center gap-2 pt-4 text-sm font-semibold text-muted-foreground transition hover:text-primary"
          data-testid="link-back-to-search"
        >
          <ArrowLeft className="size-4" /> Edit your search
        </Link>

        <section className="reveal pb-10 pt-10 sm:pt-14">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-primary">
                Your shortlist
              </p>
              <h1
                className="mt-2 font-serif text-[clamp(2.8rem,6vw,5.4rem)] font-semibold leading-[.95] tracking-[-.06em]"
                data-testid="text-job-results-title"
              >
                Job Results
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
                {showLiveJobs
                  ? `${jobs.length} live openings${savedSearch.sourceFilterActive ? ' from your selected sources' : ''} ranked against your search.`
                  : 'Five example roles ranked against the skills and interests you entered.'}
              </p>
            </div>
            <span
              className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[.14em] text-primary"
              data-testid="badge-job-source"
            >
              <span className="size-2 rounded-full bg-primary" /> {showLiveJobs ? 'Live openings' : 'Demo Jobs'}
            </span>
          </div>
        </section>

        {showLiveJobs && jobs.length === 0 ? (
          <section className="reveal reveal-delay-1 rounded-2xl border border-border bg-card p-8 text-center shadow-sm" data-testid="empty-selected-job-sources">
            <p className="font-serif text-2xl font-semibold tracking-[-.03em]">No openings from those sources</p>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
              The live search returned openings, but none matched the source sites selected for this search.
            </p>
            <Link href="/" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:shadow-md">
              Edit your sources <ArrowLeft className="size-4" />
            </Link>
          </section>
        ) : (
          <section className="reveal reveal-delay-1 space-y-3" data-testid="section-demo-job-results">
            {jobs.map((job, index) => (
            <article
              key={job.id}
              className="group rounded-2xl border border-border bg-card p-5 shadow-[0_5px_18px_hsl(199_26%_17%/.035)] transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md sm:p-6"
              data-testid={`card-demo-job-${job.id}`}
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary font-mono text-sm font-bold tracking-[-.08em] text-secondary-foreground">
                  {job.company
                    .split(/[\s.&]+/)
                    .filter(Boolean)
                    .map((word) => word[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="mb-1 font-mono text-[10px] uppercase tracking-[.16em] text-muted-foreground">
                        0{index + 1} · {job.isLive ? `Live · ${job.sourceLabel}` : 'Demo Job'}
                      </p>
                      <h2
                        className="font-serif text-2xl font-semibold tracking-[-.03em] group-hover:text-primary"
                        data-testid={`text-demo-job-title-${job.id}`}
                      >
                        {job.title}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">{job.company}</p>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl bg-secondary/60 px-3 py-2 sm:shrink-0">
                      <div
                        className="relative grid size-11 place-items-center rounded-full"
                        style={{
                          background: `conic-gradient(hsl(var(--primary)) ${job.matchPercentage * 3.6}deg, hsl(var(--muted)) 0deg)`,
                        }}
                        data-testid={`text-match-percentage-${job.id}`}
                      >
                        <div className="grid size-[calc(100%-6px)] place-items-center rounded-full bg-card">
                          <span className="text-xs font-bold tabular-nums">{job.matchPercentage}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[.12em] text-muted-foreground">
                          Match
                        </p>
                        <p className="text-sm font-semibold">Based on your profile</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5 capitalize">
                      <BriefcaseBusiness className="size-3.5" /> {job.workMode === 'onsite' ? 'On-site' : job.workMode}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-3.5" /> {job.isLive ? `${job.sourceLabel} posting` : 'Example opening'}
                    </span>
                  </div>

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-muted-foreground">
                      Required skills
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill) => {
                        const matches = inputs.some((input) => {
                          const term = normalize(input);
                          const normalizedSkill = normalize(skill);
                          return normalizedSkill.includes(term) || term.includes(normalizedSkill);
                        });
                        return (
                          <span
                            key={skill}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${
                              matches
                                ? 'border-[#3e8e80]/30 bg-[#3e8e80]/10 text-[#286d61]'
                                : 'border-border bg-background text-muted-foreground'
                            }`}
                          >
                            {matches && <Check className="size-3" />}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
                {job.isLive ? (
                  job.sourceUrl ? (
                    <a
                      href={job.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:mt-1"
                      data-testid={`button-view-job-${job.id}`}
                    >
                      View Job <ArrowUpRight className="size-4" />
                    </a>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted-foreground sm:mt-1">
                      Posting link unavailable
                    </span>
                  )
                ) : (
                  <Link
                    href={`/jobs/${job.id}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:mt-1"
                    data-testid={`button-view-job-${job.id}`}
                  >
                    View Job <ArrowUpRight className="size-4" />
                  </Link>
                )}
              </div>
            </article>
            ))}
          </section>
        )}

        <p className="reveal reveal-delay-2 mt-8 text-center text-xs leading-5 text-muted-foreground">
          {showLiveJobs
            ? 'Live openings and source labels come from TheirStack posting URLs. Match percentages are directional estimates based on your search.'
            : 'Demo Jobs are example listings for this first version. Match percentages are directional estimates based on your entered skills and interests.'}
        </p>
      </main>
    </div>
  );
}

function readSavedSearch() {
  if (typeof window === 'undefined') return { skills: [] as string[], interests: [], role: '', location: '', selectedSources: [] as string[], sourceFilterActive: false };
  try {
    const raw = window.sessionStorage.getItem('jobmatch-demo-search');
    if (!raw) return { skills: [] as string[], interests: [], role: '', location: '', selectedSources: [] as string[], sourceFilterActive: false };
    const parsed = JSON.parse(raw) as { skills?: unknown; interests?: unknown; role?: unknown; location?: unknown; selectedSources?: unknown; sourceFilterActive?: unknown };
    return {
      skills: Array.isArray(parsed.skills) ? parsed.skills.filter((value): value is string => typeof value === 'string') : [],
      interests: Array.isArray(parsed.interests) ? parsed.interests.filter((value): value is string => typeof value === 'string') : [],
      role: typeof parsed.role === 'string' ? parsed.role : '',
      location: typeof parsed.location === 'string' ? parsed.location : '',
      selectedSources: Array.isArray(parsed.selectedSources) ? parsed.selectedSources.filter((value): value is string => typeof value === 'string') : [],
      sourceFilterActive: parsed.sourceFilterActive === true,
    };
  } catch {
    return { skills: [] as string[], interests: [], role: '', location: '', selectedSources: [] as string[], sourceFilterActive: false };
  }
}
