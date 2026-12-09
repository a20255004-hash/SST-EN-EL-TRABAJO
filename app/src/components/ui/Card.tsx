import type { HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLElement> & { as?: 'section' | 'article' | 'div'; tone?: 'plain' | 'soft' | 'hero' };

const tones = {
  plain: 'bg-surface border border-line shadow-md',
  soft: 'bg-brand-soft border border-line shadow-sm',
  hero: 'bg-amanecer on-amanecer shadow-lg',
};

export function Card({ as: Tag = 'section', tone = 'plain', className = '', ...rest }: Props) {
  return <Tag className={`relative overflow-hidden rounded-xl p-5 sm:p-6 ${tones[tone]} ${className}`} {...rest} />;
}
