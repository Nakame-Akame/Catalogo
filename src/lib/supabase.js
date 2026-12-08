import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY

// null mientras no se configure .env: el formulario no se muestra.
export const supabase = url && key ? createClient(url, key) : null
