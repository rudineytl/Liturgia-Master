
import { createClient } from '@supabase/supabase-js';

// As chaves são injetadas ou lidas diretamente para garantir que o erro "supabaseUrl is required" não ocorra
const supabaseUrl = (process.env as any).SUPABASE_URL || 'https://lmvmloylcdrklmfcwlci.supabase.co';
const supabaseAnonKey = (process.env as any).SUPABASE_ANON_KEY || 'sb_publishable_RcRzn3g4oMV999oLjlNa4Q_3iDQrRXQ';

// Validação rigorosa das chaves
export const isSupabaseConfigured = 
  Boolean(supabaseUrl) && 
  Boolean(supabaseAnonKey) && 
  supabaseUrl !== 'undefined' && 
  supabaseUrl.startsWith('https://');

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null as any;

if (!isSupabaseConfigured) {
  console.error("ERRO: Supabase não configurado corretamente. Verifique URL e Chave Anon.");
}
