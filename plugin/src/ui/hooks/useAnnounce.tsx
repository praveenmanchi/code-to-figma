// One polite live region for the whole plugin: tells screen readers what changed when nothing they are on has changed.
import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type Announce = (message: string) => void;

const AnnounceContext = createContext<Announce>(() => undefined);

export function AnnounceProvider({ children }: { children: ReactNode }): JSX.Element {
  const [said, setSaid] = useState({ message: '', count: 0 });
  const announce = useCallback<Announce>((message) => setSaid(({ count }) => ({ message, count: count + 1 })), []);
  return (
    <AnnounceContext.Provider value={announce}>
      {children}
      {/* A new element each time, so that the same message is read again. */}
      <div role="status" aria-live="polite" data-announcer="" className="sr-only"><span key={said.count}>{said.message}</span></div>
    </AnnounceContext.Provider>
  );
}

/** Says a short sentence, e.g. "Scan done, 6 components found". Does nothing outside the provider. */
export const useAnnounce = (): Announce => useContext(AnnounceContext);
