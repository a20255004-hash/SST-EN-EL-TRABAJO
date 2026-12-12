import { describe, expect, it } from 'vitest';
import { esClaveDeServicio } from './supabase';

const jwt = (role: string) => `x.${btoa(JSON.stringify({ role })).replace(/=/g, '')}.y`;

describe('esClaveDeServicio', () => {
  it('detecta la clave service_role', () => expect(esClaveDeServicio(jwt('service_role'))).toBe(true));
  it('acepta la clave anon', () => expect(esClaveDeServicio(jwt('anon'))).toBe(false));
  it('acepta claves publishable (no JWT)', () => expect(esClaveDeServicio('sb_publishable_abc123')).toBe(false));
});
