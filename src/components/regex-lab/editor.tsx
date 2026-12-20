import { useRef } from 'react';
import { AlignLeft, RotateCcw, CircleHelp } from 'lucide-react';
import type { Match } from '@/lib/regex';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
export function Editor({ text, onChange, matches, onReset }: { text: string; onChange: (text: string) => void; matches: Match[]; onReset: () => void }) {
  const overlay = useRef<HTMLDivElement>(null);
  const numbers = useRef<HTMLDivElement>(null);
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  matches.forEach((match, i) => {
    if (match.start < cursor) return;
    parts.push(text.slice(cursor, match.start));
    let innerCursor = match.start;
    const inner: React.ReactNode[] = [];
    for (const [j, range] of match.ranges.entries()) {
      if (!range || range[0] < innerCursor || range[1] > match.end) continue;
      inner.push(text.slice(innerCursor, range[0]), <span className="capture-tint" key={j}>{text.slice(range[0], range[1])}</span>);
      innerCursor = range[1];
    }
    inner.push(text.slice(innerCursor, match.end));
    const title = `Match ${i + 1} · index ${match.start}–${match.end}${match.groups.length ? ` · groups: ${match.groups.map((g, j) => `${j + 1}: ${g ?? 'unmatched'}`).join(', ')}` : ' · no capture groups'}`;
    parts.push(<Tooltip key={`${i}-${match.start}`}><TooltipTrigger asChild><mark className={`match-highlight match-${i % 3}`} aria-label={title}>{match.value ? inner : <span className="zero-match"/>}</mark></TooltipTrigger><TooltipContent>{title}</TooltipContent></Tooltip>);
    cursor = match.end;
  });
  parts.push(text.slice(cursor), '\n');
  return <section className="panel editor-panel"><div className="panel-heading"><div><AlignLeft size={16}/><h2>Test string</h2></div><div><span className="muted text-xs">Editable</span><button className="icon-button" aria-label="Reset test string" onClick={onReset}><RotateCcw size={14}/></button></div></div><div className="editor-wrap"><div className="line-numbers" ref={numbers}>{text.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}</div><div className="editor-surface"><div ref={overlay} className="editor-overlay" aria-hidden="true">{parts}</div><textarea aria-label="Test string" spellCheck={false} value={text} onChange={e => onChange(e.target.value)} onScroll={e => { if (overlay.current) { overlay.current.scrollTop = e.currentTarget.scrollTop; overlay.current.scrollLeft = e.currentTarget.scrollLeft; } if (numbers.current) numbers.current.scrollTop = e.currentTarget.scrollTop; }}/></div></div><div className="editor-bottom"><span>{text.length} characters <span className="separator-dot">·</span> {text.split('\n').length} lines</span><span><i className="legend-dot"/>Match <i className="legend-dot capture"/>Capture group</span></div><div className="editor-tip"><CircleHelp size={14}/><span>Your test string stays in your browser. Nothing is sent to a server.</span></div></section>;
}
