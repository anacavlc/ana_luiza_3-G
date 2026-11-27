import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('As variáveis do Supabase não foram configuradas.')
}

export const supabase = createClient(supabaseUrl, supabaseKey)