import { type FormEvent, useMemo, useState } from 'react';
import { ArrowRight, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { getSearchLiveJobsQueryKey, useSearchLiveJobs } from '@workspace/api-client-react';
import type { Job, JobSearchInput, JobSource } from '@workspace/api-client-react';
import { AppHeader, SelectField, SourcePill } from '@/components/jobmatch-ui';
import { useLocation } from 'wouter';

const defaults: JobSearchInput = { query: '', interests: [], skills: [], experienceYears: 3, location: '', workMode: 'any', experienceLevel: 'any', sources: [], minSalary: undefined, sort: 'best-match' };

export default function Home() {
  const [form, setForm] = useState<JobSearchInput>(defaults);
  const [interestText, setInterestText] = useState('');
  const [skillText, setSkillText] = useState('');
  const [, navigate] = useLocation();
  const liveSearchParams = {
    role: form.query?.trim() || undefined,
    location: form.location?.trim() || undefined,
  };
  const sourceSearch = useSearchLiveJobs(liveSearchParams, {
    query: {
      queryKey: getSearchLiveJobsQueryKey(liveSearchParams),
      enabled: false,
      staleTime: 5 * 60 * 1000,
    },
  });
  const sources = useMemo(
    () => getLiveSources(sourceSearch.data?.fallback ? [] : sourceSearch.data?.jobs ?? []),
    [sourceSearch.data],
  );
  const hasSearchCriteria = Boolean(
    form.query?.trim() || form.location?.trim() || interestText.trim() || skillText.trim(),
  );

  const discoverSources = async () => {
    const result = await sourceSearch.refetch();
    const liveSources = getLiveSources(result.data?.fallback ? [] : result.data?.jobs ?? []);
    setForm((current) => ({ ...current, sources: liveSources.map((source) => source.id) }));
  };

  const update = <K extends keyof JobSearchInput>(key: K, value: JobSearchInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const payload = { ...form, query: form.query?.trim() || undefined, location: form.location?.trim() || undefined, interests: interestText.split(',').map((value) => value.trim()).filter(Boolean), skills: skillText.split(',').map((value) => value.trim()).filter(Boolean), minSalary: form.minSalary ? Number(form.minSalary) : undefined };
    window.sessionStorage.setItem('jobmatch-demo-search', JSON.stringify({
      skills: payload.skills ?? [],
      interests: payload.interests ?? [],
      role: payload.query ?? '',
      location: payload.location ?? '',
      selectedSources: payload.sources ?? [],
      sourceFilterActive: Boolean(sourceSearch.data && !sourceSearch.data.fallback),
    }));
    navigate('/job-results');
  };

  return (
    <div className="job-shell noise min-h-[100dvh]">
      <AppHeader />
      <main className="mx-auto max-w-[1320px] px-5 pb-16 sm:px-8">
        <section className="reveal grid gap-10 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end lg:pt-16">
          <div className="max-w-3xl"><p className="mb-5 font-mono text-[11px] font-bold uppercase tracking-[.2em] text-primary">A calmer way to search</p><h1 className="font-serif text-[clamp(3.2rem,7vw,6.6rem)] font-semibold leading-[.93] tracking-[-.065em]">Find work that<br /><em className="font-normal text-primary">fits the whole you.</em></h1><p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">Tell us what you care about, what you can do, and how you want to work. We’ll bring the signal forward — with a match score you can actually understand.</p></div>
          <div className="hidden lg:block"><div className="relative rounded-2xl border border-border bg-card/70 p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><span className="font-mono text-[10px] uppercase tracking-[.17em] text-muted-foreground">Your search, simplified</span><span className="size-2 rounded-full bg-primary" /></div><div className="space-y-3"><div className="h-2 w-4/5 rounded-full bg-secondary" /><div className="h-2 w-3/5 rounded-full bg-secondary" /><div className="flex gap-2 pt-1"><span className="h-6 w-16 rounded-full bg-accent/60" /><span className="h-6 w-20 rounded-full bg-secondary" /></div></div><div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground"><span className="grid size-5 place-items-center rounded-full bg-[#3e8e80] text-card"><ArrowRight className="size-3" /></span> Interests → opportunities → next step</div></div></div>
        </section>

        <form onSubmit={submit} className="reveal reveal-delay-1 rounded-[1.5rem] border border-border bg-card p-5 shadow-md sm:p-7" data-testid="form-job-search">
          <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr_1fr]">
            <label className="block lg:col-span-2"><span className="mb-2 block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">What are you looking for?</span><span className="relative block"><Search className="absolute left-4 top-3.5 size-5 text-muted-foreground" /><input value={form.query ?? ''} onChange={(event) => update('query', event.target.value)} placeholder="Role, keyword, or the work you want to do" className="w-full rounded-xl border border-input bg-background py-3.5 pl-12 pr-4 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid="input-search-query" /></span></label>
            <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">Where?</span><span className="relative block"><MapPin className="absolute left-4 top-3.5 size-4 text-muted-foreground" /><input value={form.location ?? ''} onChange={(event) => update('location', event.target.value)} placeholder="City or region" className="w-full rounded-xl border border-input bg-background py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid="input-search-location" /></span></label>
            <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">Interests</span><input value={interestText} onChange={(event) => setInterestText(event.target.value)} placeholder="Climate, education, design…" className="w-full rounded-xl border border-input bg-background px-3.5 py-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid="input-search-interests" /></label>
            <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">Skills</span><input value={skillText} onChange={(event) => setSkillText(event.target.value)} placeholder="Figma, SQL, storytelling…" className="w-full rounded-xl border border-input bg-background px-3.5 py-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid="input-search-skills" /></label>
            <SelectField label="Work style" value={form.workMode ?? 'any'} onChange={(value) => update('workMode', value as JobSearchInput['workMode'])} testId="select-work-mode"><option value="any">Any work style</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option></SelectField>
            <SelectField label="Experience" value={form.experienceLevel ?? 'any'} onChange={(value) => update('experienceLevel', value as JobSearchInput['experienceLevel'])} testId="select-experience-level"><option value="any">Any level</option><option value="internship">Internship</option><option value="entry">Entry level</option><option value="mid">Mid-level</option><option value="senior">Senior</option><option value="lead">Lead</option></SelectField>
            <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">Years of experience</span><input type="number" min="0" max="50" value={form.experienceYears ?? 0} onChange={(event) => update('experienceYears', Number(event.target.value))} className="w-full rounded-xl border border-input bg-background px-3.5 py-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid="input-experience-years" /></label>
            <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">Minimum salary</span><span className="relative block"><span className="absolute left-3.5 top-3.5 text-sm text-muted-foreground">$</span><input type="number" min="0" step="1000" value={form.minSalary ?? ''} onChange={(event) => update('minSalary', event.target.value ? Number(event.target.value) : undefined)} placeholder="Any salary" className="w-full rounded-xl border border-input bg-background py-3.5 pl-8 pr-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid="input-minimum-salary" /></span></label>
          </div>
            <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-muted-foreground"><SlidersHorizontal className="size-3.5" /> Search across</div>
                  <button
                    type="button"
                    onClick={discoverSources}
                    disabled={!hasSearchCriteria || sourceSearch.isFetching}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                    data-testid="button-discover-job-sources"
                  >
                    <Search className="size-3" />
                    {sourceSearch.isFetching ? 'Checking live sources…' : sources.length ? 'Refresh sources' : 'Find live sources'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sources.map((source) => (
                    <SourcePill
                      key={source.id}
                      source={source}
                      selected={form.sources?.includes(source.id) ?? false}
                      onClick={() => update('sources', form.sources?.includes(source.id) ? form.sources.filter((id) => id !== source.id) : [...(form.sources ?? []), source.id])}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground" aria-live="polite">
                  {sourceSearch.isFetching
                    ? 'Checking current openings for their original posting sites…'
                    : sourceSearch.isError
                      ? 'Live sources could not be loaded. Try again, or continue with all sources.'
                      : sourceSearch.data?.fallback
                        ? 'Live source details are unavailable right now. Your search will use Demo Jobs if live results are unavailable.'
                        : sourceSearch.data && !sources.length
                          ? 'No live source details were returned for this search. All live results remain available.'
                          : sources.length
                            ? `${sources.length} source${sources.length === 1 ? '' : 's'} found in current live results. Selected sources will be used on the results page.`
                            : 'Add a role, location, interest, or skill, then find the live source sites available for that search.'}
                </p>
              </div>
              <button type="submit" className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:shadow-md" data-testid="button-search-jobs">Find my matches<ArrowRight className="size-4" /></button>
            </div>
        </form>

         <section className="reveal reveal-delay-2 grid gap-4 py-16 md:grid-cols-3"><div className="md:col-span-2 rounded-2xl border border-border bg-card p-7 sm:p-9"><p className="font-mono text-[10px] uppercase tracking-[.18em] text-primary">Start with the why</p><h2 className="mt-3 max-w-lg font-serif text-3xl font-semibold leading-tight tracking-[-.04em]">The right role is more than a title.</h2><p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">JobMatch looks at the details that make work feel like yours — then shows you what’s strong, what’s missing, and what’s worth a conversation.</p><div className="mt-7 flex flex-wrap gap-2"><span className="rounded-full bg-secondary px-3 py-2 text-xs text-secondary-foreground">Interests matter</span><span className="rounded-full bg-accent/50 px-3 py-2 text-xs text-accent-foreground">Context matters</span><span className="rounded-full bg-secondary px-3 py-2 text-xs text-secondary-foreground">You decide</span></div></div><div className="rounded-2xl bg-[#3e8e80] p-7 text-[#f6f1e7]"><p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#d9e7d9]">A useful promise</p><p className="mt-12 font-serif text-2xl leading-tight">No black-box scores. Just a clearer next step.</p></div></section>
      </main>
    </div>
  );
}

function getLiveSources(jobs: Job[]): JobSource[] {
  const sources = new Map<string, JobSource>();
  for (const job of jobs) {
    const source = sources.get(job.source);
    if (source) {
      source.openingCount += 1;
    } else {
      sources.set(job.source, {
        id: job.source,
        label: job.sourceLabel,
        color: '#3e8e80',
        openingCount: 1,
      });
    }
  }
  return [...sources.values()].sort(
    (left, right) => right.openingCount - left.openingCount || left.label.localeCompare(right.label),
  );
}
