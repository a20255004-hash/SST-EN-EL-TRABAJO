import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Cliente de Supabase. Solo usa la URL del proyecto y la clave publishable/anon (pública por diseño:
 * la seguridad la dan las políticas RLS). NUNCA pongas aquí la clave service_role.
 * Sin variables configuradas devuelve null y la app sigue funcionando con los datos del navegador.
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const clave = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

/** Una clave service_role es un JWT con rol "service_role": se rechaza para no exponerla en el navegador. */
export function esClaveDeServicio(k: string): boolean {
  try {
    const carga = JSON.parse(atob(k.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/') ?? ''));
    return carga?.role === 'service_role';
  } catch {
    return false;
  }
}

export const supabaseConfigurado = Boolean(url && clave && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url) && !esClaveDeServicio(clave));

export const supabase: SupabaseClient | null = supabaseConfigurado
  ? createClient(url!, clave!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
