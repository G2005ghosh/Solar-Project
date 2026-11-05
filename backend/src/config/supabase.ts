// Optional legacy client. Application data is stored in MongoDB via src/config/db.ts.
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://demo.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'demo-key';

export const supabase = createClient(supabaseUrl, supabaseKey);
