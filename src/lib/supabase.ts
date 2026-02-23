import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://krbanuuzwjmdvsgkjxos.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtyYmFudXV6d2ptZHZzZ2tqeG9zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwNTYyMTUsImV4cCI6MjA4NTYzMjIxNX0._iKJeZ3MwkB_nM1vo5U7Mabj8TLU_tfOVHg51bQ2DwM";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
