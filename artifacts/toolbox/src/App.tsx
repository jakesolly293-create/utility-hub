import { type ChangeEvent, type DragEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  ArrowLeft, ArrowRight, Binary, CalendarDays, Calculator, Check, ChevronDown, Clipboard,
  Clock3, Code2, Copy, Download, FileImage, FileJson, FileText, Filter, FolderOpen,
  Github, Globe2, Image as ImageIcon, Info, Keyboard, Link as LinkIcon, LockKeyhole,
  Menu, Moon, MoreHorizontal, Percent, Play, QrCode, RefreshCw, RotateCcw, Search,
  ShieldCheck, SlidersHorizontal, Sparkles, Sun, Timer, Type, Upload, X, Zap,
  type LucideIcon,
} from 'lucide-react';
import { Link, Route, Switch, Router as WouterRouter, useLocation, useParams } from 'wouter';
import QRCode from 'qrcode';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

type Category = 'Image' | 'Text' | 'Calculators' | 'Utility' | 'Developer';
type Tool = { slug: string; name: string; description: string; category: Category; icon: LucideIcon; popular?: boolean };

const tools: Tool[] = [
  { slug: 'image-compressor', name: 'Image Compressor', description: 'Shrink image file sizes without losing the detail that matters.', category: 'Image', icon: ImageIcon, popular: true },
  { slug: 'image-resizer', name: 'Image Resizer', description: 'Resize images to exact dimensions in a few clicks.', category: 'Image', icon: SlidersHorizontal },
  { slug: 'image-cropper', name: 'Image Cropper', description: 'Crop an image to a clean, centered frame.', category: 'Image', icon: FileImage },
  { slug: 'jpg-to-png', name: 'JPG to PNG', description: 'Convert JPG images to transparent-friendly PNG files.', category: 'Image', icon: FileImage },
  { slug: 'png-to-jpg', name: 'PNG to JPG', description: 'Turn PNG images into compact JPG files locally.', category: 'Image', icon: FileImage },
  { slug: 'image-to-pdf', name: 'Image to PDF', description: 'Package an image into a downloadable PDF document.', category: 'Image', icon: FileText },
  { slug: 'word-counter', name: 'Word Counter', description: 'Count words, characters, sentences, and reading time.', category: 'Text', icon: Type, popular: true },
  { slug: 'character-counter', name: 'Character Counter', description: 'Keep a close eye on characters, spaces, and line breaks.', category: 'Text', icon: Type },
  { slug: 'case-converter', name: 'Case Converter', description: 'Switch text between sentence, upper, lower, and title case.', category: 'Text', icon: Type },
  { slug: 'remove-duplicate-lines', name: 'Remove Duplicate Lines', description: 'Clean repeated lines while preserving the original order.', category: 'Text', icon: FileText },
  { slug: 'basic-calculator', name: 'Basic Calculator', description: 'A clear, keyboard-friendly calculator for everyday maths.', category: 'Calculators', icon: Calculator, popular: true },
  { slug: 'percentage-calculator', name: 'Percentage Calculator', description: 'Work out percentages, changes, and proportions simply.', category: 'Calculators', icon: Percent },
  { slug: 'age-calculator', name: 'Age Calculator', description: 'Find an exact age in years, months, and days.', category: 'Calculators', icon: CalendarDays },
  { slug: 'emi-calculator', name: 'EMI Calculator', description: 'Estimate monthly loan payments and total interest.', category: 'Calculators', icon: Calculator },
  { slug: 'discount-calculator', name: 'Discount Calculator', description: 'See your savings and final price at a glance.', category: 'Calculators', icon: Percent },
  { slug: 'gst-calculator', name: 'GST Calculator', description: 'Add or remove GST from a price with confidence.', category: 'Calculators', icon: Calculator },
  { slug: 'qr-code-generator', name: 'QR Code Generator', description: 'Make a downloadable QR code from any short text or link.', category: 'Utility', icon: QrCode, popular: true },
  { slug: 'password-generator', name: 'Password Generator', description: 'Create strong, private passwords right in your browser.', category: 'Utility', icon: LockKeyhole },
  { slug: 'unit-converter', name: 'Unit Converter', description: 'Convert length, weight, temperature, and more.', category: 'Utility', icon: RefreshCw },
  { slug: 'date-difference-calculator', name: 'Date Difference Calculator', description: 'Measure the exact time between two calendar dates.', category: 'Utility', icon: CalendarDays },
  { slug: 'stopwatch', name: 'Stopwatch', description: 'A precise stopwatch with laps for focused work or sport.', category: 'Utility', icon: Timer },
  { slug: 'countdown-timer', name: 'Countdown Timer', description: 'Set a simple countdown for cooking, study, or breaks.', category: 'Utility', icon: Clock3 },
  { slug: 'json-formatter', name: 'JSON Formatter', description: 'Make JSON readable, structured, and easy to inspect.', category: 'Developer', icon: FileJson, popular: true },
  { slug: 'json-validator', name: 'JSON Validator', description: 'Check JSON syntax and get a helpful error when it fails.', category: 'Developer', icon: FileJson },
  { slug: 'base64-encoder-decoder', name: 'Base64 Encoder / Decoder', description: 'Encode or decode Base64 text without sending it anywhere.', category: 'Developer', icon: Binary },
  { slug: 'url-encoder-decoder', name: 'URL Encoder / Decoder', description: 'Safely encode or decode URL components.', category: 'Developer', icon: LinkIcon },
];

const categoryMeta: Record<Category, { note: string; icon: LucideIcon; tint: string }> = {
  Image: { note: 'Resize, convert, crop, and compress your visuals.', icon: ImageIcon, tint: 'coral' },
  Text: { note: 'Small text fixes that save surprising amounts of time.', icon: Type, tint: 'sand' },
  Calculators: { note: 'Straight answers for money, dates, and everyday maths.', icon: Calculator, tint: 'teal' },
  Utility: { note: 'Useful little helpers for the moments between tasks.', icon: Sparkles, tint: 'blue' },
  Developer: { note: 'Quick, private tools for code and data.', icon: Code2, tint: 'ink' },
};

function Meta({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = `${title} | ToolBox`;
    const set = (name: string, content: string, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let node = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!node) { node = document.createElement('meta'); node.setAttribute(property ? 'property' : 'name', name); document.head.appendChild(node); }
      node.content = content;
    };
    set('description', description);
    set('og:title', `${title} | ToolBox`, true);
    set('og:description', description, true);
    set('og:type', 'website', true);
    const canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement || document.head.appendChild(document.createElement('link')) as HTMLLinkElement;
    canonical.rel = 'canonical'; canonical.href = window.location.href.split('#')[0];
  }, [title, description]);
  return null;
}

function Logo() {
  return <Link href="/" className="flex items-center gap-2.5" data-testid="link-logo"><span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Zap size={18} strokeWidth={2.8} /></span><span className="text-[1.1rem] font-bold tracking-[-.04em]">ToolBox<span className="text-accent">.</span></span></Link>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('toolbox-theme') === 'dark');
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('toolbox-theme', dark ? 'dark' : 'light'); }, [dark]);
  const links = [['/tools', 'All tools'], ['/categories', 'Categories'], ['/about', 'About']];
  return <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
    <div className="page-shell flex h-[68px] items-center justify-between">
      <Logo />
      <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">{links.map(([href, label]) => <Link key={href} href={href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" data-testid={`link-nav-${label.toLowerCase().replace(' ', '-')}`}>{label}</Link>)}</nav>
      <div className="flex items-center gap-1.5">
        <button className="grid size-10 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground" aria-label="Toggle color mode" onClick={() => setDark(v => !v)} data-testid="button-theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button className="grid size-10 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground md:hidden" aria-label="Open menu" onClick={() => setOpen(v => !v)} data-testid="button-menu">{open ? <X size={21} /> : <Menu size={21} />}</button>
      </div>
    </div>
    {open && <nav className="border-t border-border px-4 py-3 md:hidden" aria-label="Mobile navigation">{[...links, ['/contact', 'Contact']].map(([href, label]) => <Link onClick={() => setOpen(false)} key={href} href={href} className="block rounded-lg px-3 py-3 text-sm font-medium hover:bg-muted" data-testid={`link-mobile-${label.toLowerCase()}`}>{label}</Link>)}</nav>}
  </header>;
}

function Footer() {
  return <footer className="mt-20 border-t border-border bg-muted/40"><div className="page-shell grid gap-10 py-12 sm:grid-cols-[1.4fr_2fr]"><div><Logo /><p className="mt-4 max-w-[220px] text-sm leading-6 text-muted-foreground">Free tools for everyday tasks.</p><div className="mt-5 flex items-center gap-3 text-muted-foreground"><Github size={17} /><Globe2 size={17} /></div></div><div className="grid grid-cols-2 gap-8 sm:grid-cols-3"><div><p className="eyebrow text-muted-foreground">Explore</p><div className="mt-4 space-y-3 text-sm">{[['/', 'Home'], ['/tools', 'All Tools'], ['/categories', 'Categories']].map(([h, l]) => <Link key={h} href={h} className="block text-muted-foreground hover:text-foreground" data-testid={`link-footer-${l.toLowerCase().replace(' ', '-')}`}>{l}</Link>)}</div></div><div><p className="eyebrow text-muted-foreground">ToolBox</p><div className="mt-4 space-y-3 text-sm">{[['/about', 'About'], ['/contact', 'Contact'], ['/privacy', 'Privacy Policy']].map(([h, l]) => <Link key={h} href={h} className="block text-muted-foreground hover:text-foreground" data-testid={`link-footer-${l.toLowerCase().replace(' ', '-')}`}>{l}</Link>)}</div></div><div><p className="eyebrow text-muted-foreground">Legal</p><div className="mt-4 space-y-3 text-sm">{[['/terms', 'Terms'], ['/disclaimer', 'Disclaimer']].map(([h, l]) => <Link key={h} href={h} className="block text-muted-foreground hover:text-foreground" data-testid={`link-footer-${l.toLowerCase()}`}>{l}</Link>)}</div></div></div></div><div className="page-shell border-t border-border py-5 text-xs text-muted-foreground">© 2026 ToolBox. All rights reserved.</div></footer>;
}

function Shell({ children }: { children: ReactNode }) { return <div className="grain min-h-[100dvh]"><Header />{children}<Footer /></div>; }

function Ad({ className = '' }: { className?: string }) { return <div className={`flex min-h-[84px] items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 ${className}`}><span className="eyebrow text-muted-foreground/70">Advertisement</span></div>; }

function SearchBox({ value, onChange, onSubmit, placeholder = 'Search tools...' }: { value: string; onChange: (v: string) => void; onSubmit?: () => void; placeholder?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key === '/' && event.target instanceof HTMLElement && !['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);
  return <label className="group flex h-14 items-center gap-3 rounded-2xl border border-border bg-card px-4 shadow-[0_7px_24px_hsl(204_31%_18%/_.05)] transition focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10"><Search size={19} className="shrink-0 text-muted-foreground" /><input ref={inputRef} value={value} onChange={e => onChange(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/70" placeholder={placeholder} aria-label={placeholder} data-testid="input-search" />{value && <button type="button" onClick={() => onChange('')} className="text-muted-foreground hover:text-foreground" aria-label="Clear search" data-testid="button-clear-search"><X size={17} /></button>}<kbd className="hidden rounded-md border border-border bg-muted px-2 py-1 font-mono text-[10px] text-muted-foreground sm:block">/</kbd></label>;
}

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  return <div className="group flex min-h-[190px] flex-col rounded-2xl border border-border bg-card p-5 transition duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_14px_34px_hsl(204_31%_18%/_.08)]" data-testid={`card-tool-${tool.slug}`}><div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon size={19} /></span>{tool.popular && <span className="eyebrow rounded-full bg-accent/15 px-2 py-1 text-accent">Popular</span>}</div><div className="mt-5 flex-1"><h3 className="font-semibold tracking-[-.02em]">{tool.name}</h3><p className="mt-2 text-sm leading-5 text-muted-foreground">{tool.description}</p></div><Link href={`/tools/${tool.slug}`} className="mt-5 flex items-center gap-1 text-sm font-semibold text-primary transition group-hover:gap-2" data-testid={`link-use-tool-${tool.slug}`}>Use tool <ArrowRight size={15} /></Link></div>;
}

function Home() {
  const [search, setSearch] = useState('');
  const [, navigate] = useLocation();
  const matches = tools.filter(t => `${t.name} ${t.description} ${t.category}`.toLowerCase().includes(search.toLowerCase())).slice(0, 6);
  const shortcuts: [string, LucideIcon, string][] = [['Compress image', ImageIcon, 'image-compressor'], ['Count words', Type, 'word-counter'], ['Format JSON', FileJson, 'json-formatter'], ['Make a QR', QrCode, 'qr-code-generator']];
  return <Shell><Meta title="Free Online Tools for Everyone" description="Simple, fast and free tools for your everyday needs. Process files locally with ToolBox." /><main><section className="relative overflow-hidden border-b border-border"><div className="pointer-events-none absolute -right-20 -top-24 size-[360px] rounded-full bg-accent/10 blur-3xl" /><div className="page-shell grid gap-10 pb-14 pt-16 md:grid-cols-[1.1fr_.9fr] md:items-center md:pb-20 md:pt-24"><div className="rise"><p className="eyebrow flex items-center gap-2 text-primary"><span className="size-1.5 rounded-full bg-accent" />No account. No uploads.</p><h1 className="mt-5 max-w-[690px] text-5xl font-bold leading-[.98] tracking-[-.065em] sm:text-6xl md:text-7xl">Free Online Tools<br /><span className="text-primary">for Everyone.</span></h1><p className="mt-6 max-w-[490px] text-lg leading-7 text-muted-foreground">Simple, fast and free tools for your everyday needs.</p><div className="mt-8 max-w-[590px]"><SearchBox value={search} onChange={setSearch} onSubmit={() => search.trim() && navigate(`/tools?q=${encodeURIComponent(search.trim())}`)} placeholder="What do you need to get done?" /></div><div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-primary" /> Your files stay on your device</span><span className="flex items-center gap-1.5"><Zap size={14} className="text-accent" /> Instant results</span></div></div><div className="relative mx-auto w-full max-w-[390px] rise delay-2"><div className="absolute -left-3 top-8 hidden rounded-xl border border-border bg-card p-3 shadow-lg sm:block"><span className="eyebrow text-muted-foreground">Today’s tiny win</span><p className="mt-1 text-sm font-semibold">JSON, finally readable.</p></div><div className="rounded-[28px] border border-primary/20 bg-primary p-5 shadow-[0_22px_60px_hsl(168_49%_34%/_.22)]"><div className="flex items-center justify-between text-primary-foreground"><span className="font-mono text-xs opacity-75">TOOLBOX / QUICK SHELF</span><MoreHorizontal size={18} /></div><div className="mt-5 grid grid-cols-2 gap-3">{shortcuts.map(([label, Icon, slug]) => <Link href={`/tools/${slug}`} key={slug} className="rounded-2xl bg-primary-foreground/10 p-4 text-primary-foreground transition hover:bg-primary-foreground/20"><span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground"><Icon size={17} /></span><p className="mt-5 text-sm font-semibold">{label}</p><ArrowRight size={14} className="mt-2 opacity-60" /></Link>)}</div><div className="mt-3 rounded-2xl bg-primary-foreground/10 p-4"><div className="flex items-center justify-between"><span className="text-sm text-primary-foreground/75">Everything local</span><Check size={16} className="text-accent" /></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-primary-foreground/15"><div className="h-full w-[82%] rounded-full bg-accent" /></div></div></div></div></div></section>{search && <section className="page-shell py-12"><div className="flex items-center justify-between"><div><p className="eyebrow text-muted-foreground">Quick results</p><h2 className="mt-2 text-2xl font-bold tracking-tight">Tools matching “{search}”</h2></div><Link href={`/tools?q=${encodeURIComponent(search.trim())}`} className="text-sm font-semibold text-primary" data-testid="link-see-all-results">See all</Link></div><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{matches.map(t => <ToolCard key={t.slug} tool={t} />)}</div>{!matches.length && <EmptyState title="No tool found yet" text="Try a broader search, or browse the full shelf." />}</section>}<section className="page-shell py-16 md:py-20"><div className="flex items-end justify-between gap-4"><div><p className="eyebrow text-accent">Start here</p><h2 className="mt-2 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Popular shortcuts</h2></div><Link href="/tools" className="hidden items-center gap-2 text-sm font-semibold text-primary sm:flex" data-testid="link-browse-tools">Browse all tools <ArrowRight size={15} /></Link></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tools.filter(t => t.popular).map(t => <ToolCard key={t.slug} tool={t} />)}</div></section><section className="page-shell pb-16"><Ad className="min-h-[112px]" /></section><section className="bg-secondary/50"><div className="page-shell py-16 md:py-20"><div className="max-w-xl"><p className="eyebrow text-primary">The shelf, sorted</p><h2 className="mt-2 text-3xl font-bold tracking-[-.04em] sm:text-4xl">One small task.<br />One calm place to do it.</h2></div><div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{(Object.keys(categoryMeta) as Category[]).map(category => { const C = categoryMeta[category]; const Icon = C.icon; return <Link key={category} href={`/tools?category=${category}`} className={`category-${C.tint} group rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:shadow-lg`} data-testid={`link-category-${category.toLowerCase()}`}><Icon size={21} className="text-primary" /><h3 className="mt-8 font-semibold">{category}</h3><p className="mt-2 text-sm leading-5 text-muted-foreground">{C.note}</p><ArrowRight size={16} className="mt-5 text-primary transition group-hover:translate-x-1" /></Link>; })}</div></div></section><section className="page-shell py-16"><div className="grid gap-6 rounded-3xl border border-border bg-card p-7 sm:p-10 md:grid-cols-[1fr_.75fr] md:items-center"><div><p className="eyebrow text-primary">Built differently</p><h2 className="mt-3 text-3xl font-bold tracking-[-.04em]">Useful by default.<br />Private by design.</h2><p className="mt-4 max-w-md leading-6 text-muted-foreground">Most tools run entirely in your browser. Your files and text do not make a trip to a server just to do a simple job.</p></div><div className="grid grid-cols-2 gap-3 text-sm"><div className="rounded-2xl bg-muted p-4"><ShieldCheck className="text-primary" size={20} /><p className="mt-8 font-semibold">Local processing</p><p className="mt-1 text-xs text-muted-foreground">Your data stays close.</p></div><div className="rounded-2xl bg-muted p-4"><Zap className="text-accent" size={20} /><p className="mt-8 font-semibold">No sign-up</p><p className="mt-1 text-xs text-muted-foreground">Open and get moving.</p></div></div></div></section></main></Shell>;
}

function EmptyState({ title, text }: { title: string; text: string }) { return <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center"><Search className="mx-auto text-muted-foreground" size={24} /><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm text-muted-foreground">{text}</p></div>; }

function ToolsPage() {
  const [location] = useLocation();
  const readParams = () => new URLSearchParams(window.location.search || location.split('?')[1] || '');
  const [query, setQuery] = useState(() => readParams().get('q') || '');
  const [category, setCategory] = useState<Category | 'All'>(() => (readParams().get('category') as Category) || 'All');
  useEffect(() => { const params = readParams(); setQuery(params.get('q') || ''); setCategory((params.get('category') as Category) || 'All'); }, [location]);
  const filtered = tools.filter(t => (category === 'All' || t.category === category) && `${t.name} ${t.description} ${t.category}`.toLowerCase().includes(query.toLowerCase()));
  return <Shell><Meta title="All Tools" description="Browse every free, private browser tool in ToolBox." /><main className="page-shell py-12 md:py-16"><div className="max-w-2xl"><p className="eyebrow text-primary">The full shelf</p><h1 className="mt-3 text-4xl font-bold tracking-[-.055em] sm:text-6xl">Small tools.<br /><span className="text-primary">Big relief.</span></h1><p className="mt-5 max-w-lg text-muted-foreground">Everything here is free, quick, and designed to get out of your way.</p></div><div className="mt-10 grid gap-3 md:grid-cols-[1fr_auto]"><SearchBox value={query} onChange={setQuery} placeholder="Search by tool, task, or category..." /><div className="flex items-center gap-2 overflow-x-auto pb-1"><Filter size={16} className="shrink-0 text-muted-foreground" />{(['All', ...Object.keys(categoryMeta)] as (Category | 'All')[]).map(c => <button key={c} onClick={() => setCategory(c)} className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${category === c ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:border-primary/50'}`} data-testid={`button-filter-${c.toLowerCase()}`}>{c}</button>)}</div></div><div className="mt-12 flex items-center justify-between"><p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">{filtered.length}</span> tools available</p><span className="eyebrow text-muted-foreground">Runs in your browser</span></div>{filtered.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(t => <ToolCard key={t.slug} tool={t} />)}</div> : <div className="mt-5"><EmptyState title="Nothing on this shelf" text="Try another search or remove the category filter." /></div>}<Ad className="mt-12" /></main></Shell>;
}

function CategoriesPage() { return <Shell><Meta title="Categories" description="Explore ToolBox tools by category: image, text, calculators, utility, and developer tools." /><main className="page-shell py-12 md:py-16"><p className="eyebrow text-primary">Find your lane</p><h1 className="mt-3 text-4xl font-bold tracking-[-.055em] sm:text-6xl">Browse by<br /><span className="text-primary">category.</span></h1><div className="mt-12 grid gap-5 md:grid-cols-2">{(Object.keys(categoryMeta) as Category[]).map(category => { const M = categoryMeta[category]; const Icon = M.icon; const list = tools.filter(t => t.category === category); return <section key={category} className="rounded-3xl border border-border bg-card p-6 sm:p-8"><div className="flex items-start justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary"><Icon /></span><span className="eyebrow text-muted-foreground">{list.length} tools</span></div><h2 className="mt-8 text-2xl font-bold">{category}</h2><p className="mt-2 max-w-sm text-muted-foreground">{M.note}</p><div className="mt-6 border-t border-border pt-2">{list.slice(0, 4).map(t => <Link key={t.slug} href={`/tools/${t.slug}`} className="flex items-center justify-between border-b border-border/70 py-3 text-sm hover:text-primary" data-testid={`link-category-tool-${t.slug}`}><span>{t.name}</span><ArrowRight size={15} /></Link>)}</div><Link href={`/tools?category=${category}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary" data-testid={`link-view-category-${category.toLowerCase()}`}>View all {category.toLowerCase()} <ArrowRight size={15} /></Link></section>; })}</div></main></Shell>; }

function dataUrlToBytes(dataUrl: string) {
  const encoded = dataUrl.split(',')[1] || '';
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function buildImagePdf(jpeg: Uint8Array, width: number, height: number) {
  const pageWidth = 595;
  const pageHeight = 842;
  const scale = Math.min((pageWidth - 40) / width, (pageHeight - 40) / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;
  const x = (pageWidth - drawWidth) / 2;
  const y = (pageHeight - drawHeight) / 2;
  const content = `q\n${drawWidth.toFixed(2)} 0 0 ${drawHeight.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm\n/Im0 Do\nQ\n`;
  const contentLength = new TextEncoder().encode(content).byteLength;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>`,
    `<< /Length ${contentLength} >>`,
  ];
  const encoder = new TextEncoder();
  const ascii = (value: string) => encoder.encode(value);
  const chunks: Uint8Array[] = [ascii('%PDF-1.4\n')];
  const offsets = [0];
  let byteOffset = chunks[0].byteLength;

  objects.forEach((object, index) => {
    offsets.push(byteOffset);
    const header = ascii(`${index + 1} 0 obj\n${object}\n`);
    chunks.push(header);
    byteOffset += header.byteLength;
    if (index === 3) {
      const end = ascii('\nendstream\nendobj\n');
      chunks.push(ascii('stream\n'), jpeg, end);
      byteOffset += 7 + jpeg.byteLength + end.byteLength;
    } else if (index === 4) {
      const contentBytes = ascii(`stream\n${content}endstream\nendobj\n`);
      chunks.push(contentBytes);
      byteOffset += contentBytes.byteLength;
    } else {
      const end = ascii('endobj\n');
      chunks.push(end);
      byteOffset += end.byteLength;
    }
  });

  const xrefOffset = byteOffset;
  const xrefEntries = offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  chunks.push(ascii(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xrefEntries}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`));
  const totalBytes = chunks.reduce((total, chunk) => total + chunk.byteLength, 0);
  const combined = new ArrayBuffer(totalBytes);
  const output = new Uint8Array(combined);
  let cursor = 0;
  chunks.forEach(chunk => { output.set(chunk, cursor); cursor += chunk.byteLength; });
  return new Blob([combined], { type: 'application/pdf' });
}

function ImageTool({ slug }: { slug: string }) {
  const [file, setFile] = useState<File | null>(null); const [src, setSrc] = useState(''); const [result, setResult] = useState<{ url: string; bytes: number; type: string; width: number; height: number } | null>(null); const [error, setError] = useState(''); const [quality, setQuality] = useState('0.75'); const [width, setWidth] = useState(''); const inputRef = useRef<HTMLInputElement>(null);
  const process = (f: File) => {
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(f.type)) {
      setError('Please choose a JPG, PNG, GIF, or WebP image.');
      setFile(null);
      setSrc('');
      setResult(null);
      return;
    }
    setError('');
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setSrc(String(reader.result));
    reader.onerror = () => setError('This image could not be read. Please choose another file.');
    reader.readAsDataURL(f);
    setResult(null);
  };
  const onDrop = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) process(f); };
  const run = () => {
    if (!file || !src) return;
    if (slug === 'image-resizer' && (!Number.isFinite(Number(width)) || Number(width) < 1)) {
      setError('Enter a valid width greater than 0 pixels.');
      return;
    }
    setError('');
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      let w = image.naturalWidth;
      let h = image.naturalHeight;
      if (slug === 'image-resizer') {
        w = Number(width);
        h = Math.max(1, Math.round(image.naturalHeight * w / image.naturalWidth));
      }
      if (slug === 'image-cropper') {
        const side = Math.min(w, h);
        w = side;
        h = side;
      }
      const type = slug === 'jpg-to-png'
        ? 'image/png'
        : slug === 'png-to-jpg' || slug === 'image-to-pdf'
          ? 'image/jpeg'
          : file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      canvas.width = w;
      canvas.height = h;
      const context = canvas.getContext('2d');
      if (!context) {
        setError('Your browser could not create an image canvas. Try a different browser.');
        return;
      }
      if (type === 'image/jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, w, h);
      }
      if (slug === 'image-cropper') {
        const side = image.naturalWidth < image.naturalHeight ? image.naturalWidth : image.naturalHeight;
        const sx = (image.naturalWidth - side) / 2;
        const sy = (image.naturalHeight - side) / 2;
        context.drawImage(image, sx, sy, side, side, 0, 0, side, side);
      } else {
        context.drawImage(image, 0, 0, w, h);
      }
       try {
         const url = canvas.toDataURL(type, Number(quality));
         const encoded = url.split(',')[1] || '';
         const padding = encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0;
         setResult({ url, bytes: Math.max(0, Math.floor(encoded.length * 3 / 4) - padding), type, width: w, height: h });
       } catch {
         setError('This image is too large or uses a format your browser cannot export.');
       }
    };
    image.onerror = () => setError('This image could not be opened. Please choose another file.');
    image.src = src;
  };
  const reset = () => { setFile(null); setSrc(''); setResult(null); setError(''); if (inputRef.current) inputRef.current.value = ''; };
  const download = () => {
    if (!result) return;
    const filename = file?.name.replace(/\.[^.]+$/, '') || 'toolbox-image';
    if (slug === 'image-to-pdf') {
      const blob = buildImagePdf(dataUrlToBytes(result.url), result.width, result.height);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${filename}.pdf`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = result.url;
    anchor.download = `${filename}-${slug}.${result.type === 'image/png' ? 'png' : 'jpg'}`;
    anchor.click();
  };
  return <div className="space-y-5"><div ref={el => { if (el) el.ondragover = e => e.preventDefault(); }} onDrop={onDrop} onClick={() => inputRef.current?.click()} className="cursor-pointer rounded-2xl border-2 border-dashed border-border bg-muted/30 px-5 py-12 text-center transition hover:border-primary/50 hover:bg-secondary/40" data-testid="dropzone-image"><input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e: ChangeEvent<HTMLInputElement>) => e.target.files?.[0] && process(e.target.files[0])} /><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-primary"><Upload size={21} /></span><h3 className="mt-4 font-semibold">{file ? file.name : 'Drop an image here'}</h3><p className="mt-1 text-sm text-muted-foreground">{file ? `${Math.round(file.size / 1024)} KB selected` : 'or click to browse from your device'}</p><p className="mt-4 text-xs text-muted-foreground">JPG, PNG, WebP, or GIF · processed locally</p></div>{error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert" data-testid="status-image-error">{error}</p>}{file && <div className="grid gap-4 sm:grid-cols-2">{src && <div className="overflow-hidden rounded-2xl border border-border bg-muted p-3"><p className="eyebrow mb-3 text-muted-foreground">Original</p><img src={src} alt="Original preview" className="max-h-56 w-full object-contain" data-testid="img-original-preview" /></div>}{result && <div className="overflow-hidden rounded-2xl border border-primary/30 bg-secondary/40 p-3"><p className="eyebrow mb-3 text-primary">Processed</p><img src={result.url} alt="Processed preview" className="max-h-56 w-full object-contain" data-testid="img-processed-preview" /></div>}</div>}{(slug === 'image-compressor' || slug === 'png-to-jpg' || slug === 'jpg-to-png') && <label className="block text-sm font-medium">Quality <span className="text-muted-foreground">{Math.round(Number(quality) * 100)}%</span><input type="range" min=".2" max="1" step=".05" value={quality} onChange={e => setQuality(e.target.value)} className="mt-3 w-full accent-[hsl(var(--primary))]" data-testid="input-image-quality" /></label>}{slug === 'image-resizer' && <label className="block text-sm font-medium">New width (px)<input value={width} onChange={e => setWidth(e.target.value)} type="number" min="1" placeholder="e.g. 1200" className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" data-testid="input-image-width" /></label>}{file && <div className="flex flex-wrap gap-3"><button onClick={run} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:brightness-110" data-testid="button-process-image"><Zap size={16} /> {result ? 'Process again' : 'Process image'}</button>{result && <button onClick={download} className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground transition hover:brightness-105" data-testid="button-download-image"><Download size={16} /> Download</button>}<button onClick={reset} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition hover:bg-muted" data-testid="button-reset-image"><RotateCcw size={15} /> Reset</button></div>}{result && <p className="text-sm text-muted-foreground" data-testid="status-image-size">Original: {Math.round((file?.size || 0) / 1024)} KB · Processed: {Math.round(result.bytes / 1024)} KB</p>}</div>;
}

function TextTool({ slug }: { slug: string }) {
  const [text, setText] = useState(''); const [mode, setMode] = useState('sentence'); const [result, setResult] = useState<string | null>(null);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0; const chars = text.length; const lines = text ? text.split(/\r?\n/).length : 0;
  const convert = () => { let out = text; if (slug === 'case-converter') { out = mode === 'upper' ? text.toUpperCase() : mode === 'lower' ? text.toLowerCase() : mode === 'title' ? text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : text.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase()); } else if (slug === 'remove-duplicate-lines') out = [...new Set(text.split(/\r?\n/).map(x => x.trim()).filter(Boolean))].join('\n'); setResult(out); };
  const display = result ?? text;
  return <div className="space-y-4"><textarea value={text} onChange={e => { setText(e.target.value); setResult(null); }} placeholder={slug === 'remove-duplicate-lines' ? 'Paste lines here…' : 'Start typing or paste text here…'} className="min-h-[230px] w-full resize-y rounded-2xl border border-input bg-background p-4 text-sm leading-6 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" data-testid="textarea-text-tool" />{slug === 'case-converter' && <div className="flex flex-wrap gap-2">{[['sentence', 'Sentence case'], ['upper', 'UPPERCASE'], ['lower', 'lowercase'], ['title', 'Title Case']].map(([v, l]) => <button key={v} onClick={() => setMode(v)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${mode === v ? 'border-primary bg-secondary text-primary' : 'border-border text-muted-foreground'}`} data-testid={`button-case-${v}`}>{l}</button>)}</div>}<div className="grid grid-cols-3 gap-2 rounded-xl bg-muted p-3 text-center text-xs text-muted-foreground"><span><strong className="block text-lg text-foreground">{words}</strong>words</span><span><strong className="block text-lg text-foreground">{chars}</strong>characters</span><span><strong className="block text-lg text-foreground">{lines}</strong>lines</span></div>{result !== null && <div className="rounded-2xl border border-primary/30 bg-secondary/30 p-4"><div className="flex items-center justify-between"><p className="eyebrow text-primary">Result</p><button onClick={() => navigator.clipboard?.writeText(result)} className="text-muted-foreground hover:text-primary" aria-label="Copy result" data-testid="button-copy-text-result"><Copy size={16} /></button></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6">{display}</p></div>}<div className="flex flex-wrap gap-3"><button disabled={!text} onClick={convert} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40" data-testid="button-process-text"><Sparkles size={16} /> {slug === 'remove-duplicate-lines' ? 'Remove duplicates' : 'Convert text'}</button><button onClick={() => { setText(''); setResult(null); }} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted" data-testid="button-reset-text"><RotateCcw size={15} /> Reset</button></div></div>;
}

function NumberInput({ label, value, onChange, placeholder = '0' }: { label: string; value: string; onChange: (x: string) => void; placeholder?: string }) { return <label className="block text-sm font-medium">{label}<input type="number" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" data-testid={`input-${label.toLowerCase().replaceAll(' ', '-')}`} /></label>; }

function evaluateExpression(expression: string) {
  const compact = expression.replace(/\s+/g, '');
  const tokens = compact.match(/(?:\d+(?:\.\d*)?|\.\d+|[()+\-*/%])/g);
  if (!tokens || tokens.join('') !== compact) throw new Error('Invalid expression');
  let index = 0;
  const peek = () => tokens[index];
  const consume = () => tokens[index++];
  const parsePrimary = (): number => {
    const token = peek();
    if (token === '+' || token === '-') {
      consume();
      const value = parsePrimary();
      return token === '-' ? -value : value;
    }
    if (token === '(') {
      consume();
      const value = parseAdditive();
      if (consume() !== ')') throw new Error('Invalid expression');
      return value;
    }
    if (!token || !/^(?:\d|\.)/.test(token)) throw new Error('Invalid expression');
    consume();
    const value = Number(token);
    if (!Number.isFinite(value)) throw new Error('Invalid expression');
    return value;
  };
  const parseMultiplicative = (): number => {
    let value = parsePrimary();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const operator = consume();
      const right = parsePrimary();
      if (operator === '/' && right === 0) throw new Error('Cannot divide by zero');
      value = operator === '*' ? value * right : operator === '/' ? value / right : value % right;
      if (!Number.isFinite(value)) throw new Error('Invalid result');
    }
    return value;
  };
  function parseAdditive(): number {
    let value = parseMultiplicative();
    while (peek() === '+' || peek() === '-') {
      const operator = consume();
      const right = parseMultiplicative();
      value = operator === '+' ? value + right : value - right;
      if (!Number.isFinite(value)) throw new Error('Invalid result');
    }
    return value;
  }
  const value = parseAdditive();
  if (index !== tokens.length || !Number.isFinite(value)) throw new Error('Invalid expression');
  return value;
}

function encodeBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function decodeBase64(value: string) {
  const binary = atob(value.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function CalculatorTool({ slug }: { slug: string }) {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [c, setC] = useState(''); const [date, setDate] = useState(''); const [result, setResult] = useState<string | null>(null);
  const calculate = () => {
    const x = Number(a);
    const y = Number(b);
    const z = Number(c);
    if (slug === 'basic-calculator') {
      try {
        if (!a.trim()) throw new Error('Empty expression');
        setResult(`Result: ${evaluateExpression(a)}`);
      } catch {
        setResult('Please enter a valid expression.');
      }
    } else if (slug === 'percentage-calculator') {
      setResult(a.trim() && b.trim() && Number.isFinite(x) && Number.isFinite(y) ? `${((x * y) / 100).toFixed(2)} — ${y}% of ${x}` : 'Enter two valid numbers.');
    } else if (slug === 'discount-calculator') {
      setResult(a.trim() && b.trim() && Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && y <= 100 ? `You save ${(x * y / 100).toFixed(2)}. Final price: ${(x - x * y / 100).toFixed(2)}` : 'Enter a valid price and discount from 0 to 100%.');
    } else if (slug === 'gst-calculator') {
      setResult(a.trim() && b.trim() && Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 ? `GST: ${(x * y / 100).toFixed(2)}. Total: ${(x + x * y / 100).toFixed(2)}` : 'Enter a valid price and GST rate.');
    } else if (slug === 'emi-calculator') {
      const r = y / 1200;
      const n = z * 12;
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || x <= 0 || y < 0 || n <= 0) {
        setResult('Enter a valid loan amount, interest rate, and term.');
      } else {
        const emi = r ? x * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : x / n;
        setResult(Number.isFinite(emi) ? `Monthly EMI: ${emi.toFixed(2)} · Total interest: ${(emi * n - x).toFixed(2)}` : 'Enter smaller, valid loan values.');
      }
    } else if (slug === 'age-calculator') {
      const birth = new Date(`${date}T00:00:00`);
      const now = new Date();
      if (!date || Number.isNaN(birth.getTime()) || birth > now) {
        setResult('Choose a valid date in the past.');
      } else {
        let years = now.getFullYear() - birth.getFullYear();
        if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) years--;
        setResult(`You are ${years} years old.`);
      }
    }
  };
  const reset = () => { setA(''); setB(''); setC(''); setDate(''); setResult(null); };
  const labels: Record<string, string[]> = { 'percentage-calculator': ['Number', 'Percentage'], 'discount-calculator': ['Original price', 'Discount %'], 'gst-calculator': ['Base price', 'GST %'], 'emi-calculator': ['Loan amount', 'Annual interest %', 'Loan term (years)'] };
  return <div className="space-y-5">{slug === 'basic-calculator' ? <label className="block text-sm font-medium">Expression<input value={a} onChange={e => setA(e.target.value)} placeholder="(120 + 35) / 5" className="mt-2 h-14 w-full rounded-xl border border-input bg-background px-4 font-mono text-lg outline-none focus:border-primary" data-testid="input-expression" /></label> : slug === 'age-calculator' ? <label className="block text-sm font-medium">Date of birth<input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" data-testid="input-date-of-birth" /></label> : <div className="grid gap-4 sm:grid-cols-3">{(labels[slug] || []).map((label, i) => <NumberInput key={label} label={label} value={[a, b, c][i]} onChange={[setA, setB, setC][i]} />)}</div>}{result && <div className="rounded-2xl bg-primary p-5 text-primary-foreground" data-testid="status-calculator-result"><p className="eyebrow opacity-75">Your result</p><p className="mt-2 text-xl font-semibold">{result}</p></div>}<div className="flex gap-3"><button onClick={calculate} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground" data-testid="button-calculate"><Calculator size={16} /> Calculate</button><button onClick={reset} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted" data-testid="button-reset-calculator"><RotateCcw size={15} /> Reset</button></div></div>;
}

function DeveloperTool({ slug }: { slug: string }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const run = () => {
    try {
      setError('');
      let out = '';
      if (slug === 'json-formatter') out = JSON.stringify(JSON.parse(input), null, 2);
      else if (slug === 'json-validator') { JSON.parse(input); out = 'Valid JSON. Your structure checks out.'; }
      else if (slug === 'base64-encoder-decoder') out = mode === 'encode' ? encodeBase64(input) : decodeBase64(input);
      else if (slug === 'url-encoder-decoder') out = mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input);
      setOutput(out);
    } catch {
      setError(slug === 'json-validator' ? 'This is not valid JSON. Check commas, quotes, and brackets.' : mode === 'decode' ? 'Could not decode this input. Check the format and try again.' : 'Could not process this input. Check the text and try again.');
      setOutput('');
    }
  };
  const isEncodingTool = slug === 'base64-encoder-decoder' || slug === 'url-encoder-decoder';
  return <div className="space-y-4">{isEncodingTool && <div className="flex gap-2" role="group" aria-label="Encoding direction">{(['encode', 'decode'] as const).map(value => <button key={value} onClick={() => { setMode(value); setOutput(''); setError(''); }} className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize ${mode === value ? 'border-primary bg-secondary text-primary' : 'border-border text-muted-foreground'}`} data-testid={`button-developer-${value}`}>{value}</button>)}</div>}<textarea value={input} onChange={e => { setInput(e.target.value); setError(''); }} className="min-h-[220px] w-full rounded-2xl border border-input bg-background p-4 font-mono text-sm leading-6 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10" placeholder={slug.startsWith('json') ? '{ "hello": "ToolBox" }' : mode === 'decode' ? 'Paste encoded text here…' : 'Paste text here…'} data-testid="textarea-developer-input" />{error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert" data-testid="status-developer-error">{error}</p>}{output && <div className="relative rounded-2xl border border-primary/30 bg-secondary/30 p-4"><button onClick={() => navigator.clipboard?.writeText(output)} className="absolute right-3 top-3 rounded-lg p-2 text-primary hover:bg-primary/10" aria-label="Copy output" data-testid="button-copy-developer"><Copy size={16} /></button><pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words pr-8 font-mono text-sm" data-testid="text-developer-output">{output}</pre></div>}<div className="flex gap-3"><button onClick={run} disabled={!input} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-40" data-testid="button-run-developer"><Play size={15} /> Run tool</button><button onClick={() => { setInput(''); setOutput(''); setError(''); }} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted" data-testid="button-reset-developer"><RotateCcw size={15} /> Reset</button></div></div>;
}

function PasswordTool() { const [length, setLength] = useState('18'); const [password, setPassword] = useState(''); const generate = () => { const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*'; const arr = new Uint32Array(Number(length)); crypto.getRandomValues(arr); setPassword([...arr].map(n => chars[n % chars.length]).join('')); }; return <div className="space-y-5"><div className="flex items-center justify-between"><label className="text-sm font-medium">Length <span className="text-muted-foreground">{length}</span><input value={length} onChange={e => setLength(e.target.value)} type="range" min="8" max="48" className="mt-3 block w-56 accent-[hsl(var(--primary))]" data-testid="input-password-length" /></label><LockKeyhole size={28} className="text-primary" /></div><div className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-input bg-muted px-4 font-mono text-sm break-all">{password || <span className="text-muted-foreground">Your private password appears here</span>}{password && <button onClick={() => navigator.clipboard?.writeText(password)} aria-label="Copy password" className="shrink-0 text-primary" data-testid="button-copy-password"><Copy size={17} /></button>}</div><div className="flex gap-3"><button onClick={generate} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground" data-testid="button-generate-password"><RefreshCw size={16} /> Generate</button><button onClick={() => setPassword('')} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted" data-testid="button-reset-password"><RotateCcw size={15} /> Reset</button></div></div>; }

function QRTool() {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draw = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !value.trim()) return;
    try {
      setError('');
      await QRCode.toCanvas(canvas, value, { errorCorrectionLevel: 'M', margin: 2, width: 256, color: { dark: '#14272a', light: '#fbfaf6' } });
      setGenerated(true);
    } catch {
      setGenerated(false);
      setError('This text is too long for a QR code. Try a shorter value.');
    }
  };
  useEffect(() => {
    setGenerated(false);
    setError('');
    if (!value) {
      const canvas = canvasRef.current;
      if (canvas) canvas.width = canvas.height = 0;
      return;
    }
    void draw();
  }, [value]);
  const download = () => {
    if (!generated || !canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = 'toolbox-qr-code.png';
    a.click();
  };
  return <div className="space-y-5"><label className="block text-sm font-medium">Text or URL<input value={value} onChange={e => setValue(e.target.value)} placeholder="https://example.com" className="mt-2 h-12 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" data-testid="input-qr-value" /></label>{error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert" data-testid="status-qr-error">{error}</p>}<div className="grid place-items-center rounded-2xl bg-muted p-8"><canvas ref={canvasRef} className={`size-56 max-w-full ${value ? '' : 'hidden'}`} aria-label="Generated QR code" data-testid="canvas-qr" />{!value && <div className="py-12 text-center text-sm text-muted-foreground"><QrCode className="mx-auto mb-3" />Your code will appear here</div>}</div><div className="flex gap-3"><button onClick={() => void draw()} disabled={!value.trim()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-40" data-testid="button-generate-qr"><QrCode size={16} /> Generate</button>{value && <button onClick={download} disabled={!generated} className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground disabled:opacity-40" data-testid="button-download-qr"><Download size={16} /> Download PNG</button>}</div></div>;
}

function UtilityTool({ slug }: { slug: string }) {
  if (slug === 'password-generator') return <PasswordTool />; if (slug === 'qr-code-generator') return <QRTool />; if (slug === 'stopwatch' || slug === 'countdown-timer') return <TimerTool countdown={slug === 'countdown-timer'} />;
  if (slug === 'unit-converter') return <UnitTool />; return <DateTool />;
}
function UnitTool() {
  const [value, setValue] = useState('');
  const [from, setFrom] = useState('km');
  const [to, setTo] = useState('mi');
  const units: Record<string, { category: 'distance' | 'weight'; factor: number }> = {
    km: { category: 'distance', factor: 1 }, mi: { category: 'distance', factor: 1.60934 },
    m: { category: 'distance', factor: .001 }, ft: { category: 'distance', factor: .0003048 },
    kg: { category: 'weight', factor: 1 }, lb: { category: 'weight', factor: .453592 },
  };
  const numeric = Number(value);
  const incompatible = Boolean(value.trim()) && units[from].category !== units[to].category;
  const result = value.trim() && Number.isFinite(numeric) && !incompatible ? (numeric * units[from].factor / units[to].factor).toFixed(4).replace(/\.?0+$/, '') : '';
  const message = value.trim() && !Number.isFinite(numeric) ? 'Enter a valid number.' : incompatible ? 'Choose units from the same category.' : '';
  const options = [['km', 'Kilometres'], ['mi', 'Miles'], ['m', 'Metres'], ['ft', 'Feet'], ['kg', 'Kilograms'], ['lb', 'Pounds']];
  return <div className="space-y-5"><div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end"><NumberInput label="Value" value={value} onChange={setValue} /><select value={from} onChange={e => setFrom(e.target.value)} className="h-11 rounded-lg border border-input bg-background px-3" data-testid="select-unit-from">{options.map(([unit, label]) => <option key={unit} value={unit}>{label}</option>)}</select><select value={to} onChange={e => setTo(e.target.value)} className="h-11 rounded-lg border border-input bg-background px-3" data-testid="select-unit-to">{options.map(([unit, label]) => <option key={unit} value={unit}>{label}</option>)}</select></div><div className="rounded-2xl bg-primary p-5 text-primary-foreground"><p className="eyebrow opacity-75">Converted value</p><p className="mt-2 text-2xl font-bold">{message || result || '—'}</p></div></div>;
}
function DateTool() { const [a, setA] = useState(''); const [b, setB] = useState(''); const days = a && b ? Math.abs(Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000)) : null; return <div className="space-y-5"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Start date<input type="date" value={a} onChange={e => setA(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3" data-testid="input-start-date" /></label><label className="text-sm font-medium">End date<input type="date" value={b} onChange={e => setB(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3" data-testid="input-end-date" /></label></div><div className="rounded-2xl bg-primary p-5 text-primary-foreground"><p className="eyebrow opacity-75">Difference</p><p className="mt-2 text-2xl font-bold">{days === null ? '—' : `${days} ${days === 1 ? 'day' : 'days'}`}</p></div></div>; }
function TimerTool({ countdown }: { countdown: boolean }) { const [running, setRunning] = useState(false); const [seconds, setSeconds] = useState(countdown ? 300 : 0); const [input, setInput] = useState('5'); useEffect(() => { if (!running) return; const id = window.setInterval(() => setSeconds(s => { if (countdown && s <= 1) { setRunning(false); return 0; } return countdown ? s - 1 : s + 1; }), 1000); return () => clearInterval(id); }, [running, countdown]); const formatted = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; return <div className="text-center"><div className="rounded-3xl bg-primary px-5 py-10 text-primary-foreground"><p className="font-mono text-6xl tracking-tight" data-testid="text-timer">{formatted}</p>{countdown && !running && <label className="mt-5 inline-flex items-center gap-2 text-sm">Minutes <input value={input} onChange={e => { const value = e.target.value; setInput(value); const minutes = Number(value); setSeconds(Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes * 60) : 0); }} type="number" min="1" step="1" className="w-20 rounded-lg bg-primary-foreground/15 px-2 py-2 text-center text-primary-foreground outline-none" data-testid="input-countdown-minutes" /></label>}</div><div className="mt-5 flex justify-center gap-3"><button onClick={() => setRunning(v => v ? false : (countdown && seconds > 0 ? true : !countdown))} disabled={countdown && seconds <= 0} className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground disabled:opacity-40" data-testid="button-toggle-timer">{running ? 'Pause' : 'Start'} <Play size={15} /></button><button onClick={() => { setRunning(false); setInput(countdown ? '5' : ''); setSeconds(countdown ? 300 : 0); }} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted" data-testid="button-reset-timer"><RotateCcw size={15} /> Reset</button></div></div>; }

function ToolPage() {
  const { slug = '' } = useParams<{ slug: string }>(); const tool = tools.find(t => t.slug === slug);
  if (!tool) return <NotFound />;
  const render = tool.category === 'Image' ? <ImageTool slug={slug} /> : tool.category === 'Text' ? <TextTool slug={slug} /> : tool.category === 'Calculators' ? <CalculatorTool slug={slug} /> : tool.category === 'Developer' ? <DeveloperTool slug={slug} /> : <UtilityTool slug={slug} />;
  const Icon = tool.icon; const related = tools.filter(t => t.category === tool.category && t.slug !== tool.slug).slice(0, 3);
  return <Shell><Meta title={tool.name} description={tool.description} /><main className="page-shell py-10 md:py-14"><Link href="/tools" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground" data-testid="link-back-tools"><ArrowLeft size={15} /> All tools</Link><div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start"><div><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"><Icon size={21} /></span><span className="eyebrow text-primary">{tool.category}</span></div><h1 className="mt-5 text-4xl font-bold tracking-[-.055em] sm:text-5xl">{tool.name}</h1><p className="mt-4 max-w-2xl text-lg leading-7 text-muted-foreground">{tool.description}</p><div className="mt-8 rounded-3xl border border-border bg-card p-5 shadow-[0_12px_38px_hsl(204_31%_18%/_.05)] sm:p-8">{render}</div><div className="mt-10 grid gap-6 sm:grid-cols-2"><section><h2 className="flex items-center gap-2 font-semibold"><Keyboard size={17} className="text-primary" /> How to use</h2><ol className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground"><li><span className="mr-2 font-mono text-primary">01</span> Add your input or choose a file.</li><li><span className="mr-2 font-mono text-primary">02</span> Let ToolBox do the small bit of work.</li><li><span className="mr-2 font-mono text-primary">03</span> Copy or download your result.</li></ol></section><section className="rounded-2xl bg-secondary/60 p-5"><h2 className="flex items-center gap-2 font-semibold"><ShieldCheck size={17} className="text-primary" /> Private by default</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">This tool processes your data in your browser. Nothing is uploaded or stored by ToolBox.</p></section></div><section className="mt-10 border-t border-border pt-8"><h2 className="text-xl font-bold">Frequently asked questions</h2><details className="group border-b border-border py-4"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">Is this tool free to use? <ChevronDown size={17} className="transition group-open:rotate-180" /></summary><p className="mt-3 text-sm leading-6 text-muted-foreground">Yes. ToolBox tools are free to use, with no account required.</p></details><details className="group border-b border-border py-4"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">Does my data leave my device? <ChevronDown size={17} className="transition group-open:rotate-180" /></summary><p className="mt-3 text-sm leading-6 text-muted-foreground">For this browser-based tool, processing happens locally. Your input is not sent to a ToolBox server.</p></details></section></div><aside className="space-y-5 lg:sticky lg:top-24"><Ad /><div className="rounded-2xl border border-border bg-card p-5"><p className="eyebrow text-muted-foreground">More in {tool.category}</p><div className="mt-4 space-y-1">{related.map(r => <Link key={r.slug} href={`/tools/${r.slug}`} className="flex items-center justify-between rounded-lg px-2 py-3 text-sm font-medium hover:bg-muted" data-testid={`link-related-${r.slug}`}>{r.name}<ArrowRight size={15} className="text-muted-foreground" /></Link>)}</div></div></aside></div></main></Shell>;
}

const infoPages: Record<string, { title: string; description: string; kicker: string; intro: string; sections: [string, string][] }> = {
  about: { title: 'About ToolBox', description: 'Learn why ToolBox makes small everyday tasks simpler and more private.', kicker: 'A useful place on the internet', intro: 'ToolBox is the calm, capable utility shelf for the small jobs that interrupt your day.', sections: [['Small tools, thoughtfully made', 'We make focused tools that do one thing well: compress an image, clean up text, check JSON, or answer a practical calculation. No dashboards to learn and no account to create.'], ['Privacy is part of the product', 'When a task can happen in your browser, it should. We design local-first experiences so your files and text can stay on your device.'], ['Built for everyday people', 'ToolBox is for the person who needs an answer now, not a new workflow. Clear language, friendly errors, and results you can take with you.']] },
  contact: { title: 'Contact ToolBox', description: 'Learn how to report a ToolBox issue or suggest a new tool.', kicker: 'Say hello', intro: 'Found a rough edge or have a tool idea? Here is the information that helps us understand it.', sections: [['Support availability', 'This static ToolBox build does not collect messages or upload attachments. Use the support channel provided by the site owner when one is available.'], ['Report a problem', 'Include the tool name, what you expected, the steps that reproduce it, and the browser and device you were using. Please do not send private files or sensitive information.'], ['Suggestions', 'The best suggestions are specific: a task you do often, and the tiny friction you would love to remove.']] },
  privacy: { title: 'Privacy Policy', description: 'ToolBox privacy policy and local processing principles.', kicker: 'Privacy, plainly stated', intro: 'We believe a simple tool should not need a dossier about you.', sections: [['Local processing', 'Many ToolBox tools process input in your browser. Files selected for image tools are not uploaded to our servers. Results remain available in your current browser tab until you close it or reset.'], ['No account tracking', 'ToolBox does not require an account and this build does not include analytics, advertising profiles, or a server-side history of your tool inputs.'], ['Questions', 'For privacy questions, use the support channel provided by the site owner. This page is general information and not legal advice.']] },
  terms: { title: 'Terms of Use', description: 'Terms for using the free ToolBox website and browser tools.', kicker: 'The short version', intro: 'Use ToolBox for useful, lawful things. Be sensible with the results.', sections: [['Your responsibility', 'You are responsible for checking outputs before relying on them, especially financial calculations, generated codes, and converted files.'], ['Availability', 'ToolBox is provided as-is and may change over time. We aim for reliable tools but cannot promise uninterrupted availability or perfect results for every input.'], ['Fair use', 'Do not misuse the site, attempt to disrupt it, or use it to process content you do not have permission to handle.']] },
  disclaimer: { title: 'Disclaimer', description: 'Important information about ToolBox results and limitations.', kicker: 'A useful reminder', intro: 'ToolBox helps with everyday tasks, but it is not a substitute for professional advice.', sections: [['Calculations', 'Calculator results are estimates and should be checked before making financial, medical, legal, or other consequential decisions.'], ['Files and conversions', 'Always keep an original copy of important files. Browser support and file formats vary between devices.'], ['No guarantees', 'We work hard to make ToolBox accurate and clear, but cannot guarantee that every result is complete, current, or suitable for a particular purpose.']] },
};
function InfoPage({ kind }: { kind: string }) { const data = infoPages[kind]; return <Shell><Meta title={data.title} description={data.description} /><main className="page-shell max-w-4xl py-14 md:py-20"><p className="eyebrow text-primary">{data.kicker}</p><h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-[-.055em] sm:text-6xl">{data.title}</h1><p className="mt-6 max-w-2xl text-xl leading-8 text-muted-foreground">{data.intro}</p><div className="mt-14 space-y-10">{data.sections.map(([title, body]) => <section key={title} className="grid gap-3 border-t border-border pt-6 sm:grid-cols-[.65fr_1.35fr]"><h2 className="text-xl font-semibold">{title}</h2><p className="leading-7 text-muted-foreground">{body}</p></section>)}</div></main></Shell>; }

function Router() { const [location] = useLocation(); return <ErrorBoundary resetKey={location}><Switch><Route path="/" component={Home} /><Route path="/tools" component={ToolsPage} /><Route path="/tools/:slug" component={ToolPage} /><Route path="/categories" component={CategoriesPage} />{Object.keys(infoPages).map(k => <Route key={k} path={`/${k}`}><InfoPage kind={k} /></Route>)}<Route component={NotFound} /></Switch></ErrorBoundary>; }
function App() { return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>; }
export default App;