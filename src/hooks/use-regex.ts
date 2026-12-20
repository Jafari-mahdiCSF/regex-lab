import { useEffect, useState } from 'react';
import { evaluate, type Evaluation, type Session } from '@/lib/regex';
export function useRegex(session: Session) {
  const [result, setResult] = useState<Evaluation>({ matches: [], output: session.text, elapsed: 0, error: '', capped: false });
  const [pending, setPending] = useState(true);
  useEffect(() => {
    setPending(true);
    let worker: Worker | undefined;
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let url = '';
    const timer = setTimeout(() => {
      url = URL.createObjectURL(new Blob([`const evaluate = ${evaluate.toString()}; onmessage = (event) => postMessage(evaluate(event.data));`], { type: 'text/javascript' }));
      worker = new Worker(url);
      watchdog = setTimeout(() => {
        worker?.terminate();
        setResult({ matches: [], output: session.text, elapsed: 1000, error: 'Evaluation stopped after 1 second. Try a less complex pattern or shorter test text.', capped: false });
        setPending(false);
      }, 1000);
      worker.onmessage = (event: MessageEvent<Evaluation>) => { clearTimeout(watchdog); setResult(event.data); setPending(false); worker?.terminate(); };
      worker.onerror = () => { clearTimeout(watchdog); setResult({ matches: [], output: session.text, elapsed: 0, error: 'The evaluation worker could not start. Please reload and try again.', capped: false }); setPending(false); worker?.terminate(); };
      worker.postMessage(session);
    }, 150);
    return () => { clearTimeout(timer); clearTimeout(watchdog); worker?.terminate(); if (url) URL.revokeObjectURL(url); };
  }, [session.pattern, session.flags, session.text, session.replacement]);
  return { result, pending };
}
