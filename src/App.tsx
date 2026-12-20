import { useCallback, useEffect, useRef, useState } from 'react';
import { FlaskConical, Sun, Moon, Link2, History, ChevronDown, Pin, Keyboard, ArrowUpRight, BookOpen, CircleHelp, Check, Zap, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Library } from '@/components/regex-lab/library';
import { Editor } from '@/components/regex-lab/editor';
import { Results } from '@/components/regex-lab/results';
import { useRegex } from '@/hooks/use-regex';
import { defaultSession, presets } from '@/lib/presets';
import { decodeSession, encodeSession, tokenize, type Session } from '@/lib/regex';
type HistoryItem = { pattern: string; flags: string; pinned: boolean };
const flagDescriptions: Record<string,string> = { g: 'Global — find all matches, not just the first.', i: 'Ignore case — match uppercase and lowercase letters.', m: 'Multiline — ^ and $ match the start and end of each line.', s: 'Dot all — the dot also matches newlines.', u: 'Unicode — treat the pattern as Unicode code points.', y: 'Sticky — match only at the current position.' };
export default function RegexLab() {
  const [session, setSession] = useState<Session>(defaultSession);
  const [theme, setTheme] = useState('dark');
  const [ready, setReady] = useState(false);
  const [activePreset, setActivePreset] = useState('Email address');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [shortcuts, setShortcuts] = useState(false);
  const [mobileTab, setMobileTab] = useState('editor');
  const [sheetOpen, setSheetOpen] = useState(false);
  const patternRef = useRef<HTMLInputElement>(null);
  const patternOverlay = useRef<HTMLDivElement>(null);
  const { result, pending } = useRegex(session);
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('regex-lab-theme');
      if (savedTheme === 'light') setTheme('light');
      const saved = JSON.parse(localStorage.getItem('regex-lab-history') ?? '[]') as unknown;
      if (Array.isArray(saved)) setHistory(saved.filter((item): item is HistoryItem => !!item && typeof item.pattern === 'string' && typeof item.flags === 'string' && typeof item.pinned === 'boolean').slice(0,10));
    } catch { /* Storage can be unavailable in private browsing. */ }
    const shared = new URLSearchParams(window.location.hash.slice(1)).get('session');
    if (shared) { const restored = decodeSession(shared); if (restored) { setSession(restored); setActivePreset(''); } else toast.error('This share link is invalid. Loaded the email example instead.'); }
    setReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (ready) { try { localStorage.setItem('regex-lab-theme',theme); } catch { /* optional persistence */ } }
  }, [theme,ready]);
  useEffect(() => {
    if (!ready || !session.pattern || result.error || pending) return;
    const timer = setTimeout(() => setHistory(old => {
      const existing = old.find(h => h.pattern === session.pattern && h.flags === session.flags);
      const next = [{ pattern: session.pattern, flags: session.flags, pinned: existing?.pinned ?? false }, ...old.filter(h => h !== existing)];
      while (next.length > 10) { let index = next.findLastIndex(h => !h.pinned); if (index < 0) index = next.length - 1; next.splice(index,1); }
      return next;
    }), 600);
    return () => clearTimeout(timer);
  }, [session.pattern, session.flags, ready, pending, result.error]);
  useEffect(() => { if (ready) { try { localStorage.setItem('regex-lab-history',JSON.stringify(history)); } catch { /* optional persistence */ } } }, [history,ready]);
  const copy = useCallback(async (text: string, message: string) => { try { await navigator.clipboard.writeText(text); toast.success(message); } catch { toast.error('Clipboard unavailable. Check browser clipboard permissions.'); } }, []);
  const share = useCallback(() => { const url = new URL(window.location.href); url.hash = new URLSearchParams({session:encodeSession(session)}).toString(); void copy(url.toString(),'Share link copied'); }, [session,copy]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); patternRef.current?.focus(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); share(); }
      if (e.key === '?' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); setShortcuts(true); }
    };
    window.addEventListener('keydown',handler); return () => window.removeEventListener('keydown',handler);
  }, [share]);
  const update = (key: keyof Session, value: string) => setSession(old => ({...old,[key]:value}));
  const loadPreset = (index: number) => { const preset = presets[index]; if (!preset) return; setSession({...preset,replacement:'[email]'}); setActivePreset(preset.name); setSheetOpen(false); toast.success(`${preset.name} example loaded`); };
  const insert = (value: string) => { const input = patternRef.current; const start = input?.selectionStart ?? session.pattern.length; const end = input?.selectionEnd ?? start; const token = value.replace('…',''); update('pattern', session.pattern.slice(0,start)+token+session.pattern.slice(end)); setActivePreset(''); setSheetOpen(false); requestAnimationFrame(() => { input?.focus(); input?.setSelectionRange(start+token.length,start+token.length); }); };
  return <TooltipProvider delayDuration={180}><div className="app-shell"><header className="app-header"><a href={import.meta.env.BASE_URL} className="wordmark" aria-label="Regex Lab home"><span className="brand-icon"><FlaskConical size={23}/></span><span>Regex<span className="wordmark-light"> Lab</span></span><span className="beta-badge">BETA</span></a><div className="header-actions"><span className="local-badge"><i className="status-dot"/>All local. All yours.</span><Tooltip><TooltipTrigger asChild><button className="icon-button theme-button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button></TooltipTrigger><TooltipContent>Toggle theme</TooltipContent></Tooltip><Button className="share-button" onClick={share}><Link2 size={15}/><span>Copy share link</span></Button></div></header><div className="page-container"><section className="intro"><div><div className="eyebrow"><span/> YOUR REGEX, DEMYSTIFIED</div><h1>A little expression.<br className="mobile-break"/> Endless possibilities<span className="primary">.</span></h1><p>Write, test and understand regular expressions in real time.</p></div><button className="shortcuts-button" onClick={() => setShortcuts(true)}><Keyboard size={15}/><span>Keyboard shortcuts</span><kbd>?</kbd></button></section><div className="workspace"><div className="desktop-library"><Library active={activePreset} onLoad={loadPreset} onInsert={insert}/></div><main className="workspace-main"><div className="workspace-toolbar"><div className="workspace-title"><span className="workspace-status"/>Playground <span className="toolbar-divider"/> <span className="muted">JavaScript</span><span className="engine-badge">ECMAScript</span></div><div className="toolbar-actions"><Sheet open={sheetOpen} onOpenChange={setSheetOpen}><SheetTrigger asChild><button className="small-button mobile-library-button"><BookOpen size={14}/>Library</button></SheetTrigger><SheetContent side="left" className="mobile-sheet"><SheetTitle className="sr-only">Pattern library</SheetTitle><Library active={activePreset} onLoad={loadPreset} onInsert={insert}/></SheetContent></Sheet><DropdownMenu><DropdownMenuTrigger asChild><button className="history-button"><History size={14}/><span>History</span><ChevronDown size={12}/></button></DropdownMenuTrigger><DropdownMenuContent align="end" className="history-menu"><DropdownMenuLabel>Recent patterns <span className="muted">({history.length}/10)</span></DropdownMenuLabel><DropdownMenuSeparator/>{history.length === 0 && <p className="p-3 text-xs text-muted-foreground">Your patterns will appear here.</p>}{[...history].sort((a,b) => Number(b.pinned)-Number(a.pinned)).map(item => <div className="history-item" key={item.pattern+item.flags}><DropdownMenuItem onSelect={() => { setSession(old => ({...old,pattern:item.pattern,flags:item.flags})); setActivePreset(''); }}><code>/{item.pattern}/{item.flags}</code></DropdownMenuItem><button className={`icon-button ${item.pinned ? 'primary' : ''}`} aria-label={`${item.pinned ? 'Unpin' : 'Pin'} ${item.pattern}`} onClick={() => setHistory(old => old.map(h => h === item ? {...h,pinned:!h.pinned} : h))}><Pin size={13}/></button></div>)}</DropdownMenuContent></DropdownMenu></div></div><section className={`pattern-panel ${result.error ? 'has-error' : ''}`}><div className="pattern-label"><label htmlFor="regex-pattern">REGULAR EXPRESSION</label><span>Try a pattern. See what clicks.</span></div><div className="pattern-line"><span className="pattern-slash">/</span><div className="pattern-input-wrap"><div className="pattern-input-overlay" ref={patternOverlay} aria-hidden="true">{tokenize(session.pattern).map((t,i) => <span className={`token-${t.kind}`} key={i}>{t.value}</span>)}</div><input id="regex-pattern" ref={patternRef} aria-label="Regular expression" spellCheck={false} autoComplete="off" value={session.pattern} onChange={e => {update('pattern',e.target.value);setActivePreset('');}} onScroll={e => {if(patternOverlay.current) patternOverlay.current.scrollLeft=e.currentTarget.scrollLeft;}}/></div><span className="pattern-slash">/</span><div className="flags">{Object.entries(flagDescriptions).map(([flag, description]) => <Tooltip key={flag}><TooltipTrigger asChild><button aria-label={`Flag ${flag}`} aria-pressed={session.flags.includes(flag)} className={`flag-chip ${session.flags.includes(flag) ? 'active' : ''}`} onClick={() => update('flags',session.flags.includes(flag) ? session.flags.replace(flag,'') : 'gimsuy'.split('').filter(f => session.flags.includes(f) || f === flag).join(''))}>{flag}</button></TooltipTrigger><TooltipContent>{description}</TooltipContent></Tooltip>)}</div></div><div className="pattern-status" aria-live="polite">{result.error ? <span className="error-message"><X size={14}/>{result.error}</span> : <><span className="valid-pattern"><Check size={13}/>{pending ? 'Evaluating…' : 'Valid expression'}</span><span className="evaluation-metrics"><span className="match-count" data-testid="match-count">{result.matches.length} matches</span><span className="metric-divider"/><Zap size={12}/>{result.elapsed.toFixed(2)} ms</span></>}{result.capped && <span className="error-message">Limit reached: 5,000 matches.</span>}</div></section><div className="mobile-workspace-tabs"><button aria-pressed={mobileTab==='editor'} onClick={()=>setMobileTab('editor')}>Test string</button><button aria-pressed={mobileTab==='results'} onClick={()=>setMobileTab('results')}>Results <span>{result.matches.length}</span></button></div><div className={`editor-results-grid mobile-show-${mobileTab}`}><div className="editor-column"><Editor text={session.text} onChange={value => update('text',value)} matches={result.matches} onReset={() => update('text',defaultSession.text)}/></div><div className="results-column"><Results session={session} result={result} onReplace={value => update('replacement',value)} copy={(text,message) => void copy(text,message)}/></div></div><div className="workspace-bottom"><span><i className="status-dot"/> {ready ? 'Ready when you are' : 'Loading your workspace'}</span><span>JavaScript regex engine <span className="separator-dot">·</span> UTF-16 indices</span></div></main></div><div className="under-workspace"><span><CircleHelp size={14}/>Less guessing. More matching.</span><span><kbd>⌘</kbd><kbd>K</kbd> to jump to your expression</span></div></div><footer className="app-footer"><span>Built by <a href="https://mahdijafari.online" target="_blank" rel="noreferrer">Mahdi Jafari <ArrowUpRight size={12}/></a></span><span>Made for the curious. <FlaskConical size={13}/></span></footer></div><Dialog open={shortcuts} onOpenChange={setShortcuts}><DialogContent><DialogHeader><DialogTitle>Keyboard shortcuts</DialogTitle><DialogDescription>A few shortcuts to keep you in the flow.</DialogDescription></DialogHeader><div className="shortcut-row"><span>Focus regular expression</span><kbd>Ctrl / ⌘ + K</kbd></div><div className="shortcut-row"><span>Copy share link</span><kbd>Ctrl / ⌘ + Enter</kbd></div><div className="shortcut-row"><span>Show shortcuts</span><kbd>?</kbd></div><div className="shortcut-row"><span>Close dialog</span><kbd>Esc</kbd></div></DialogContent></Dialog></TooltipProvider>;
}
