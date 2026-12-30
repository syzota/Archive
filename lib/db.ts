import { createClient } from '@supabase/supabase-js';
export function db(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
 const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
 if(!url||!key)throw new Error("Supabase URL or API key is missing. Check .env.local.");
 if(key.startsWith("="))throw new Error("Remove the extra = before the Supabase API key in .env.local.");
 return createClient(url,key);
}
