
import { createClient } from '@supabase/supabase-js';

// No ambiente Vercel/GitHub, essas variáveis devem ser configuradas nas "Environment Variables" do projeto
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

// Validação de configuração
export const isSupabaseConfigured = 
  Boolean(supabaseUrl) && 
  Boolean(supabaseAnonKey) && 
  supabaseUrl !== 'undefined' && 
  supabaseUrl.startsWith('https://');

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null as any;

if (!isSupabaseConfigured) {
  console.warn("Supabase não configurado. Certifique-se de definir SUPABASE_URL e SUPABASE_ANON_KEY nas configurações da Vercel.");
}
