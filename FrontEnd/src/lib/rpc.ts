import { supabase } from "@/integrations/supabase/client";

// Helper to call database functions with proper typing
export async function callRpc<T = any>(name: string, params: Record<string, any>): Promise<T> {
  const { data, error } = await (supabase.rpc as any)(name, params);
  if (error) throw error;
  return data as T;
}
