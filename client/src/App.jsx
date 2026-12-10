import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SiteHeader, useSessionUser } from '@/components/SiteHeader';
import { HeroBanner } from '@/components/HeroBanner';
import { CoffeeFooter } from '@/components/CoffeeFooter';
import { DEPARTMENTS } from '@/data/departments';
import { LOCAL_COVER_STYLES } from '@/data/cover-styles';
import { DeptSection } from '@/components/DeptSection';

function CoverVisual() {
  return (
    <div className="relative h-[120px] w-[150px] shrink-0" aria-hidden="true">
      <div className="absolute left-0 top-3 w-[120px] rotate-[-8deg] rounded-lg bg-[#fbfaf7] p-3 shadow-[0_16px_32px_-12px_rgba(90,30,5,0.5)]">
        <p className="text-center text-[8px] font-extrabold tracking-wide text-neutral-500">
          NORTH WESTERN UNIVERSITY
        </p>
        <div className="mx-auto mt-2 flex h-7 w-7 items-center justify-center rounded-full border border-neutral-400">
          <span className="text-[6px] font-extrabold text-neutral-500">NWU</span>
        </div>
        <p className="mt-2 text-center text-[8px] font-extrabold tracking-wide text-neutral-800">
          ASSIGNMENT COVER
        </p>
        <div className="mt-2 space-y-1.5">
          {[1, 2, 3].map((line) => (
            <div key={line} className="h-[3px] rounded-full bg-neutral-300" />
          ))}
        </div>
      </div>
      <div className="absolute bottom-2 right-0 h-[86px] w-[10px] rotate-[24deg] rounded-full bg-gradient-to-b from-[#f7b32b] via-[#f7b32b] to-[#e88b9a] shadow-md" />
    </div>
  );
}

export default function HomePage() {
  const { user, loading: userLoading } = useSessionUser();
  const [styles] = useState(LOCAL_COVER_STYLES);
  const loading = false;
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return styles.filter((style) => {
      const matchDept =
        deptFilter === 'ALL' ||
        style.department === deptFilter ||
        style.department === 'ALL';
      const matchQuery =
        !q ||
        style.name.toLowerCase().includes(q) ||
        style.category.toLowerCase().includes(q);
      return matchDept && matchQuery;
    });
  }, [styles, deptFilter, query]);

  const sections = useMemo(
    () =>
      DEPARTMENTS.map((dept) => ({
        deptKey: dept.key,
        styles: filtered.filter(
          (style) =>
            style.department === dept.key || style.department === 'ALL',
        ),
      })).filter((section) => section.styles.length > 0),
    [filtered],
  );

  return (
    <div className="flex min-h-screen flex-col bg-cov-cream">
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        <a
          href="#cover-styles"
          className="group block transition-transform hover:scale-[1.005] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <HeroBanner
            title="Create a Cover Page"
            subtitle="Choose a style, enter your academic details, and download an A4 cover."
            visual={<CoverVisual />}
          />
        </a>
        <div className="-mt-5 flex justify-end">
          <Link
            to="/question-bank"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Browse previous years&apos; questions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div
          id="cover-styles"
          className="scroll-mt-24 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="relative w-full max-w-md">
            <Search
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search cover styles..."
              aria-label="Search cover styles"
              className="h-11 rounded-xl border-cov-line bg-white pl-10 text-[15px] shadow-sm"
            />
          </div>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by department"
          >
            {[{ key: 'ALL', short: 'All', color: '#1d1d1f' }, ...DEPARTMENTS].map(
              (dept) => {
                const active = deptFilter === dept.key;
                return (
                  <button
                    key={dept.key}
                    type="button"
                    onClick={() => setDeptFilter(dept.key)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-all ${
                      active
                        ? 'border-transparent bg-[#16241d] text-white shadow-md'
                        : 'border-cov-line bg-white text-foreground/75 hover:border-cov-orange/40 hover:text-foreground'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        background:
                          dept.key === 'ALL' ? '#9fd6b9' : dept.color,
                      }}
                      aria-hidden="true"
                    />
                    {dept.short}
                  </button>
                );
              },
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-8" aria-hidden="true">
            <Skeleton className="h-[120px] w-full rounded-[28px]" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-[290px] rounded-2xl"
                />
              ))}
            </div>
          </div>
        ) : sections.length === 0 &&
          (deptFilter !== 'ALL' || query.trim() !== '') ? (
          <div className="mx-auto max-w-lg rounded-[28px] border border-dashed border-cov-line bg-white/70 px-8 py-14 text-center">
            <p className="font-script text-3xl font-bold text-primary">
              No covers match your search…
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Try a different keyword or department — or clear the filters to
              browse everything.
            </p>
            <button
              type="button"
              onClick={() => {
                setDeptFilter('ALL');
                setQuery('');
              }}
              className="mt-6 rounded-xl bg-primary px-6 py-3 text-[15px] font-semibold text-white shadow-md transition hover:bg-cov-orange-dark"
            >
              Clear search &amp; filters
            </button>
          </div>
        ) : sections.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-[28px] border border-dashed border-cov-line bg-white/70 px-8 py-14 text-center">
            <p className="font-script text-3xl font-bold text-primary">
              No styles here yet…
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Admins can add cover styles from the Admin Panel — they will
              appear here instantly for every student.
            </p>
            <Button
              asChild
              className="mt-6 rounded-xl bg-primary hover:bg-cov-orange-dark"
            >
              <Link to="/admin">Open Admin Panel</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-10">
            {sections.map((section) => (
              <DeptSection
                key={section.deptKey}
                deptKey={section.deptKey}
                styles={section.styles}
              />
            ))}
          </div>
        )}
      </main>
      <CoffeeFooter userName={userLoading ? undefined : user?.name} />
    </div>
  );
}
