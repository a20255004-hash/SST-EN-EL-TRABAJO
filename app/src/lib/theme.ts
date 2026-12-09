import { useCallback, useEffect, useState } from 'react';

type Tema = 'light' | 'dark';
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
const read = (): Tema => {
  const saved = localStorage.getItem('tema');
  return saved === 'dark' || saved === 'light' ? saved : systemDark() ? 'dark' : 'light';
};

export function useTheme() {
  const [tema, setTema] = useState<Tema>(read);
  useEffect(() => {
    document.documentElement.dataset.theme = tema;
  }, [tema]);
  const toggle = useCallback(() => {
    setTema((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem('tema', next);
      return next;
    });
  }, []);
  return { tema, toggle };
}
