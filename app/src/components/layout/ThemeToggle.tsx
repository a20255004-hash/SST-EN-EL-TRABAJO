import { useTheme } from '@/lib/theme';
import { IconMoon, IconSun } from '../ui/icons';

export function ThemeToggle() {
  const { tema, toggle } = useTheme();
  const oscuro = tema === 'dark';
  return (
    <button type="button" onClick={toggle} aria-pressed={oscuro} aria-label="Modo oscuro"
      className="hit grid place-items-center rounded-pill border-2 border-line-strong bg-surface text-ink transition-colors hover:bg-surface-2">
      {oscuro ? <IconMoon /> : <IconSun />}
    </button>
  );
}
