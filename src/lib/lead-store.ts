// Persist leads to Supabase (table `leads`, see supabase/migrations/20261208120000_leads.sql).
// Never throws: if env vars or the table are missing, it logs and returns { saved: false }
// so the email path in /api/lead keeps working.
import type { Attribution } from './lead-safety';

export interface LeadRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  topic: string | null;
  message: string | null;
  source_page: string | null;
  attribution: Attribution;
  user_agent: string | null;
}

async function serviceClient() {
  // Dynamic import: ./supabase throws at module load when PUBLIC_SUPABASE_* are missing.
  const mod = await import('./supabase');
  return mod.createSupabaseServiceClient();
}

export async function saveLead(row: LeadRow): Promise<{ saved: boolean }> {
  try {
    const supabase = await serviceClient();
    const { error } = await supabase.from('leads').insert(row);
    if (error) {
      console.error('[lead-store] insert failed:', error.message);
      return { saved: false };
    }
    return { saved: true };
  } catch (err) {
    console.error('[lead-store] unavailable:', (err as Error).message);
    return { saved: false };
  }
}

export async function markLeadNotified(id: string, notified: boolean): Promise<void> {
  try {
    const supabase = await serviceClient();
    const { error } = await supabase.from('leads').update({ notified }).eq('id', id);
    if (error) console.error('[lead-store] notify flag failed:', error.message);
  } catch {
    /* already logged by saveLead */
  }
}
