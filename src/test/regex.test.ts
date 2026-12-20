import { describe, expect, it } from 'vitest';
import { evaluate, encodeSession, decodeSession, tokenize } from '../lib/regex';
import { defaultSession, presets } from '../lib/presets';
const session = (pattern: string, flags='g', text='abc', replacement='') => ({pattern,flags,text,replacement});
describe('Regex Lab rules', () => {
 it('finds the four valid default email addresses', () => { const result = evaluate(defaultSession); expect(result.error).toBe(''); expect(result.matches.map(m => m.value)).toEqual(['alex@design.co','sarah.jones@example.com','hello@regexlab.dev','support+help@company.io']); });
 it('returns constructor errors without throwing', () => expect(evaluate(session('[')).error).toContain('Invalid regular expression'));
 it('stops after one match without global or sticky flags', () => expect(evaluate(session('a','','aaa')).matches).toHaveLength(1));
 it('caps matches at 5000', () => {const result=evaluate(session('a','g','a'.repeat(6000)));expect(result.matches).toHaveLength(5000);expect(result.capped).toBe(true);});
 it('advances zero-length matches without a loop', () => expect(evaluate(session('(?:)','g','abc')).matches.map(m=>m.start)).toEqual([0,1,2,3]));
 it('advances Unicode zero-length matches by code point', () => expect(evaluate(session('(?:)','gu','😀a')).matches.map(m=>m.start)).toEqual([0,2,3]));
 it('returns numbered and named captures and exact indices', () => {const match=evaluate(session('(?<name>a)(b)','g','abc')).matches[0];expect(match?.groups).toEqual(['a','b']);expect(match?.named).toEqual({name:'a'});expect(match?.ranges).toEqual([[0,1],[1,2]]);});
 it('replaces numbered, named and full-match references', () => expect(evaluate(session('(?<word>a)(b)','g','abc','$1/$<word>/$&')).output).toBe('a/a/abc'));
 it('restores an exact Unicode share session', () => {const value=session('(?<emoji>😀)','gu','Hello 世界 😀','$<emoji>');expect(decodeSession(encodeSession(value))).toEqual(value);});
 it('rejects invalid share state', () => {expect(decodeSession('invalid')).toBeNull();expect(decodeSession(btoa('{}'))).toBeNull();});
 it('explains classes, quantifiers, anchors, groups, lookarounds, escapes and alternation', () => {const tokens=tokenize('^(?=a)(a|b)[a-z]+\\d$');expect(tokens.map(t=>t.value).join('')).toBe('^(?=a)(a|b)[a-z]+\\d$');expect(tokens.map(t=>t.kind)).toContain('quantifier');expect(tokens.find(t=>t.value==='(?=')?.description).toContain('Positive lookahead');});
 it('loads every preset as a valid expression with realistic matching examples', () => {for(const preset of presets){const result=evaluate({...preset,replacement:''});expect(result.error,preset.name).toBe('');expect(result.matches.length,preset.name).toBeGreaterThan(0);}});
});
