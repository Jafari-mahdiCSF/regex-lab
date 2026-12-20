export type Session = { pattern: string; flags: string; text: string; replacement: string };
export type Match = { value: string; start: number; end: number; groups: (string | undefined)[]; named: Record<string, string>; ranges: ([number, number] | undefined)[] };
export type Evaluation = { matches: Match[]; output: string; elapsed: number; error: string; capped: boolean };
export function evaluate(session: Session): Evaluation {
  const start = performance.now();
  try {
    const regex = new RegExp(session.pattern, session.flags.includes('d') ? session.flags : session.flags + 'd');
    const matches: Match[] = [];
    let match: RegExpExecArray | null;
    let capped = false;
    while ((match = regex.exec(session.text)) !== null) {
      matches.push({ value: match[0], start: match.index, end: match.index + match[0].length, groups: match.slice(1), named: match.groups ?? {}, ranges: match.indices?.slice(1) ?? [] });
      if (!regex.global && !regex.sticky) break;
      if (matches.length >= 5000) { capped = true; break; }
      if (match[0] === '') {
        const index = regex.lastIndex;
        const code = session.text.codePointAt(index);
        regex.lastIndex = index + (regex.unicode && code !== undefined && code > 0xffff ? 2 : 1);
      }
    }
    return { matches, output: session.text.replace(new RegExp(session.pattern, session.flags), session.replacement), elapsed: performance.now() - start, error: '', capped };
  } catch (error) {
    return { matches: [], output: session.text, elapsed: performance.now() - start, error: error instanceof Error ? error.message : 'Invalid regular expression', capped: false };
  }
}
export type Token = { value: string; description: string; kind: string };
export function tokenize(pattern: string): Token[] {
  const tokens = pattern.match(/\[(?:\\.|[^\]\\])*\]|\\(?:[pP]\{[^}]*\}|k<[^>]*>|.|$)|\(\?(?:<[=!]|[:=!]|<[^>]*>)|\{\d+(?:,\d*)?\}\??|[+*?]\??|[()^$|.]|[^\\[()+*?^$|.{}]+|./g) ?? [];
  return tokens.map(value => {
    let kind = 'literal', description = `Matches the literal text “${value}”.`;
    if (value.startsWith('[')) { kind = 'class'; description = value.startsWith('[^') ? 'Matches any character NOT in this character class.' : 'Matches one character from this character class.'; }
    else if (value.startsWith('\\')) { kind = 'escape'; description = ({ '\\d': 'Matches a digit (0–9).', '\\D': 'Matches a non-digit.', '\\w': 'Matches a word character: letter, digit or underscore.', '\\W': 'Matches a non-word character.', '\\s': 'Matches whitespace, including spaces, tabs and newlines.', '\\S': 'Matches any non-whitespace character.', '\\b': 'Matches a word boundary.', '\\B': 'Matches a position that is not a word boundary.', '\\n': 'Matches a newline.', '\\t': 'Matches a tab.' } as Record<string,string>)[value] ?? (/^\\\d/.test(value) ? 'Matches the text captured by this numbered group.' : `Matches the escaped character or reference ${value}.`); }
    else if (/^[+*?{]/.test(value)) { kind = 'quantifier'; description = (value.startsWith('+') ? 'Repeats the previous token one or more times.' : value.startsWith('*') ? 'Repeats the previous token zero or more times.' : value.startsWith('?') ? 'Makes the previous token optional.' : `Repeats the previous token ${value.replace(/[{}?]/g, '').replace(',', ' to ')} times.`) + (value.length > 1 && value.endsWith('?') ? ' Uses the shortest possible match (lazy).' : ''); }
    else if (value === '^' || value === '$') { kind = 'anchor'; description = value === '^' ? 'Matches the start of the string (or line with m).' : 'Matches the end of the string (or line with m).'; }
    else if (value.startsWith('(') || value === ')') { kind = 'group'; description = ({ '(': 'Starts a numbered capturing group.', ')': 'Closes the group.', '(?:': 'Starts a non-capturing group.', '(?=': 'Positive lookahead: requires the following pattern without consuming it.', '(?!': 'Negative lookahead: rejects the following pattern.', '(?<=': 'Positive lookbehind: requires the preceding pattern.', '(?<!': 'Negative lookbehind: rejects the preceding pattern.' } as Record<string,string>)[value] ?? `Starts a named capturing group ${value.slice(3, -1)}.`; }
    else if (value === '|') { kind = 'anchor'; description = 'Alternation: matches the expression on either side.'; }
    else if (value === '.') { kind = 'class'; description = 'Matches any character except a newline (unless s is enabled).'; }
    return { value, description, kind };
  });
}
export function encodeSession(session: Session): string {
  const bytes = new TextEncoder().encode(JSON.stringify(session));
  return btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeSession(encoded: string): Session | null {
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    if (!value || typeof value !== 'object') return null;
    const v = value as Record<string, unknown>;
    if (['pattern', 'flags', 'text', 'replacement'].every(k => typeof v[k] === 'string')) return value as Session;
    return null;
  } catch { return null; }
}
