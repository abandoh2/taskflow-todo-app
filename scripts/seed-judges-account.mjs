import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
const email = process.env.JUDGES_EMAIL;
const password = process.env.JUDGES_PASSWORD;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env or environment.');
  process.exit(1);
}
if (!email || !password) {
  console.error('Missing JUDGES_EMAIL or JUDGES_PASSWORD environment variables.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
  if (authError || !authData.user) {
    console.error('Sign in failed:', authError?.message ?? 'Unknown error');
    process.exit(1);
  }

  const userId = authData.user.id;
  const demoLists = [
    {
      name: 'Academic Tasks',
      tasks: [
        { title: 'Read lecture notes', is_completed: true },
        { title: 'Complete assignment', is_completed: false },
        { title: 'Prepare presentation', is_completed: false },
      ],
    },
    {
      name: 'Personal Tasks',
      tasks: [
        { title: 'Exercise', is_completed: true },
        { title: 'Organise workspace', is_completed: false },
      ],
    },
  ];

  for (const demo of demoLists) {
    const { data: existing } = await supabase
      .from('lists')
      .select('id, name')
      .eq('name', demo.name)
      .maybeSingle();

    let listId = existing?.id;
    if (!listId) {
      const { data: created, error: createErr } = await supabase
        .from('lists')
        .insert({ name: demo.name, user_id: userId })
        .select('id')
        .single();
      if (createErr) throw createErr;
      listId = created.id;
      console.log(`Created list: ${demo.name}`);
    } else {
      console.log(`List already exists: ${demo.name}`);
    }

    const { data: existingTasks } = await supabase
      .from('tasks')
      .select('title')
      .eq('list_id', listId);
    const titles = new Set((existingTasks ?? []).map((t) => t.title));

    const toInsert = demo.tasks
      .filter((t) => !titles.has(t.title))
      .map((t, index) => ({
        list_id: listId,
        user_id: userId,
        title: t.title,
        is_completed: t.is_completed,
        position: index,
      }));

    if (toInsert.length > 0) {
      const { error: taskErr } = await supabase.from('tasks').insert(toInsert);
      if (taskErr) throw taskErr;
      console.log(`Seeded ${toInsert.length} tasks in "${demo.name}".`);
    }
  }

  await supabase.auth.signOut();
  console.log('Done! Judges demonstration data is ready.');
}

run().catch((err) => {
  console.error('Seed failed:', err.message ?? err);
  process.exit(1);
});
