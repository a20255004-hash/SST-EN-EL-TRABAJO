import type { HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLElement> & { as?: 'section' | 'article' | 'div'; tone?: 'plain' | 'soft' | 'hero' };

const tones = {
  plain: 'cristal',
  soft: 'border border-line shadow-sm bg-[linear-gradient(135deg,var(--ss-sun-soft),var(--ss-surface)_60%,var(--ss-accent-soft))]',
  hero: 'bg-amanecer on-amanecer shadow-lg',
};

export function Card({ as: Tag = 'section', tone = 'plain', className = '', ...rest }: Props) {
  return <Tag className={`relative overflow-hidden rounded-xl p-5 sm:p-6 ${tones[tone]} ${className}`} {...rest} />;
}
