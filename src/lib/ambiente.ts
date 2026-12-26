function obrigatoria(nome: string, valor: string | undefined) {
  if (!valor) throw new Error(`Falta a variável de ambiente ${nome}. Vê .env.example.`);
  return valor;
}

// O Next só substitui NEXT_PUBLIC_* no browser quando o nome está por extenso.
export const supabaseUrl = obrigatoria(
  "NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
export const supabaseChave = obrigatoria(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
