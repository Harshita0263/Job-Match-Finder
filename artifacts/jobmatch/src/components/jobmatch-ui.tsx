import { ArrowUpRight, Check, ChevronDown, Clock3, MapPin, Sparkles, TrendingUp, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Job } from '@workspace/api-client-react';
import { Link } from 'wouter';

export function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-3" data-testid="link-brand-home">
      <span className="relative grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <span className="absolute h-4 w-1 rounded-full bg-current -rotate-45 -translate-x-1.5 translate-y-0.5" />
        <span className="absolute h-4 w-1 rounded-full bg-current rotate-45 translate-x-1.5 -translate-y-0.5" />
      </span>
      <span className="font-serif text-xl font-semibold tracking-[-.03em]">JobMatch</span>
    </Link>
  );
}

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-5 py-5 sm:px-8">
      <BrandMark />
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="hidden items-center gap-2 sm:flex"><span className="size-2 rounded-full bg-[#3e8e80]" /> Quietly finding your next move</span>
        <button className="rounded-full border border-border bg-card px-3.5 py-2 font-medium text-foreground transition hover:-translate-y-0.5 hover:shadow-sm" data-testid="button-save-profile">
          Save profile
        </button>
      </div>
    </header>
  );
}

export function SourcePill({ source, selected, onClick }: { source: { id: string; label: string; color?: string; openingCount: number }; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition-all ${selected ? 'border-foreground/30 bg-foreground text-background shadow-sm' : 'border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground'}`} data-testid={`button-source-${source.id}`}>
      <span className="size-2 rounded-full" style={{ backgroundColor: source.color || '#3e8e80' }} />
      <span>{source.label}</span>
      <span className={selected ? 'text-background/65' : 'text-muted-foreground/70'}>{source.openingCount.toLocaleString()}</span>
    </button>
  );
}

export function SearchSkeleton() {
  return (
    <div className="space-y-3" data-testid="loading-search-results" aria-label="Loading matches">
      {[1, 2, 3].map((row) => <div className="flex gap-4 rounded-2xl border border-border bg-card p-5" key={row}><div className="shimmer size-11 shrink-0 rounded-xl" /><div className="flex-1 space-y-3"><div className="shimmer h-4 w-2/5 rounded" /><div className="shimmer h-3 w-1/3 rounded" /><div className="shimmer h-3 w-4/5 rounded" /></div></div>)}
    </div>
  );
}

function MatchRing({ score, size = 'md' }: { score: number; size?: 'sm' | 'md' | 'lg' }) {
  const dimensions = size === 'lg' ? 'size-24' : size === 'sm' ? 'size-11' : 'size-14';
  const text = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-xs' : 'text-sm';
  return <div className={`${dimensions} relative grid place-items-center rounded-full`} style={{ background: `conic-gradient(hsl(var(--primary)) ${score * 3.6}deg, hsl(var(--muted)) 0deg)` }} data-testid={`status-match-score-${score}`}><div className="grid size-[calc(100%-6px)] place-items-center rounded-full bg-card"><span className={`${text} font-bold tabular-nums`}>{score}%</span></div></div>;
}

function WorkMode({ mode }: { mode: Job['workMode'] }) {
  return <span className="capitalize">{mode === 'onsite' ? 'On-site' : mode}</span>;
}

export function JobCard({ job, index }: { job: Job; index: number }) {
  const label = job.matchLabel === 'strong' ? 'Strong match' : job.matchLabel === 'good' ? 'Good match' : job.matchLabel === 'fair' ? 'Worth a look' : 'Stretch match';
  return (
    <Link href={`/jobs/${job.id}`} className="group block rounded-2xl border border-border bg-card p-5 shadow-[0_5px_18px_hsl(199_26%_17%/.035)] transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md" data-testid={`card-job-${job.id}`}>
      <div className="flex items-start gap-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary font-mono text-sm font-bold tracking-[-.08em] text-secondary-foreground">{job.companyInitials}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div><p className="mb-1 font-mono text-[10px] uppercase tracking-[.16em] text-muted-foreground">0{index + 1} · {job.sourceLabel}</p><h3 className="truncate font-serif text-xl font-semibold tracking-[-.025em] group-hover:text-primary" data-testid={`text-job-title-${job.id}`}>{job.title}</h3><p className="mt-1 text-sm text-muted-foreground">{job.company}</p></div>
            <div className="shrink-0"><MatchRing score={job.matchScore} size="sm" /></div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{job.location}</span><span className="capitalize">{job.employmentType.replace('-', ' ')}</span><span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" />{job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo}d ago`}</span></div>
          <div className="mt-4 flex items-end justify-between gap-3"><div><p className="font-mono text-xs font-bold text-foreground">{job.salaryCurrency}{job.salaryMin.toLocaleString()} – {job.salaryCurrency}{job.salaryMax.toLocaleString()}</p><p className="mt-1 text-xs text-muted-foreground"><WorkMode mode={job.workMode} /> · {label}</p></div><ArrowUpRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" /></div>
        </div>
      </div>
    </Link>
  );
}

export function InsightPanel({ job }: { job: Job }) {
  return (
    <aside className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6" data-testid="panel-match-insight">
      <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-primary" /> The honest read</div>
      <div className="mt-5 flex items-center gap-4"><MatchRing score={job.hireChance} size="lg" /><div><p className="font-serif text-2xl font-semibold">{job.hireChance}%</p><p className="text-xs leading-5 text-muted-foreground">estimated chance of<br />reaching an offer</p></div></div>
      <p className="mt-5 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">A directional estimate based on the overlap between your profile and this role. It is not a promise — context always matters.</p>
      <div className="mt-5 space-y-3"><p className="text-xs font-bold uppercase tracking-[.14em] text-muted-foreground">Why it fits</p>{job.matchReasons.length ? job.matchReasons.map((reason) => <div className="flex gap-2 text-sm leading-5" key={reason}><Check className="mt-0.5 size-4 shrink-0 text-[#3e8e80]" /><span>{reason}</span></div>) : <p className="text-sm text-muted-foreground">Your profile aligns with the core shape of this role.</p>}</div>
      {job.gaps.length > 0 && <div className="mt-5 border-t border-border pt-5"><p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-muted-foreground">Worth knowing</p>{job.gaps.map((gap) => <div className="mb-2 flex gap-2 text-sm leading-5 text-muted-foreground" key={gap}><X className="mt-0.5 size-4 shrink-0 text-primary" /><span>{gap}</span></div>)}</div>}
    </aside>
  );
}

export function MiniStat({ label, value, icon }: { label: string; value: string; icon: 'trend' | 'source' }) {
  return <div className="rounded-xl border border-border bg-card/70 p-4"><div className="mb-2 flex items-center gap-2 text-muted-foreground">{icon === 'trend' ? <TrendingUp className="size-4" /> : <Sparkles className="size-4" />}<span className="text-xs">{label}</span></div><p className="font-serif text-2xl font-semibold tracking-[-.04em]" data-testid={`text-stat-${label.toLowerCase().replaceAll(' ', '-')}`}>{value}</p></div>;
}

export function SelectField({ label, value, onChange, children, testId }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode; testId: string }) {
  return <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[.12em] text-muted-foreground">{label}</span><span className="relative block"><select value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-xl border border-input bg-card px-3.5 py-3 pr-9 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid={testId}>{children}</select><ChevronDown className="pointer-events-none absolute right-3 top-3.5 size-4 text-muted-foreground" /></span></label>;
}