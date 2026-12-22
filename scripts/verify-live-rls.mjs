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

const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
const emailA = process.env.TEST_USER_A_EMAIL;
const passwordA = process.env.TEST_USER_A_PASSWORD;
const emailB = process.env.TEST_USER_B_EMAIL;
const passwordB = process.env.TEST_USER_B_PASSWORD;

if (!url || !anonKey || !emailA || !passwordA || !emailB || !passwordB) {
  console.error('Missing required env vars (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, TEST_USER_A_*, TEST_USER_B_*).');
  process.exit(1);
}

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`PASS: ${msg}`);
}

async function run() {
  // 1. Unauthenticated client cannot read lists or tasks
  const anon = createClient(url, anonKey);
  const { data: anonLists, error: anonErr } = await anon.from('lists').select('*');
  assert(Boolean(anonErr) || (anonLists ?? []).length === 0, 'Unauthenticated request cannot read lists');

  // 2. Sign in User A & create a list + task
  const clientA = createClient(url, anonKey);
  const { data: authA, error: errA } = await clientA.auth.signInWithPassword({ email: emailA, password: passwordA });
  if (errA || !authA.user) throw errA ?? new Error('User A sign-in failed');

  const { data: listA, error: listAErr } = await clientA
    .from('lists')
    .insert({ name: `RLS Test ${Date.now()}`, user_id: authA.user.id })
    .select('*')
    .single();
  if (listAErr) throw listAErr;
  assert(Boolean(listA.id), 'User A created a private list');

  const { data: taskA, error: taskAErr } = await clientA
    .from('tasks')
    .insert({ list_id: listA.id, user_id: authA.user.id, title: 'Secret task A' })
    .select('*')
    .single();
  if (taskAErr) throw taskAErr;
  assert(Boolean(taskA.id), 'User A created a private task');

  // 3. Sign in User B & verify isolation
  const clientB = createClient(url, anonKey);
  const { data: authB, error: errB } = await clientB.auth.signInWithPassword({ email: emailB, password: passwordB });
  if (errB || !authB.user) throw errB ?? new Error('User B sign-in failed');

  const { data: bReadList } = await clientB.from('lists').select('*').eq('id', listA.id);
  assert((bReadList ?? []).length === 0, 'User B cannot read User A list');

  const { data: bReadTask } = await clientB.from('tasks').select('*').eq('id', taskA.id);
  assert((bReadTask ?? []).length === 0, 'User B cannot read User A task');

  const { error: bInsertErr } = await clientB
    .from('tasks')
    .insert({ list_id: listA.id, user_id: authB.user.id, title: 'Injected task' });
  assert(Boolean(bInsertErr), 'User B cannot insert task into User A list');

  const { data: bUpdateList } = await clientB
    .from('lists')
    .update({ name: 'Hacked' })
    .eq('id', listA.id)
    .select('*');
  assert((bUpdateList ?? []).length === 0, 'User B cannot update User A list');

  const { data: bDeleteTask } = await clientB
    .from('tasks')
    .delete()
    .eq('id', taskA.id)
    .select('*');
  assert((bDeleteTask ?? []).length === 0, 'User B cannot delete User A task');

  // 4. User A deletes list -> task cascades
  const { error: delErr } = await clientA.from('lists').delete().eq('id', listA.id);
  if (delErr) throw delErr;
  const { data: remainingTasks } = await clientA.from('tasks').select('*').eq('id', taskA.id);
  assert((remainingTasks ?? []).length === 0, 'Deleting parent list cascades to tasks');

  await clientA.auth.signOut();
  await clientB.auth.signOut();
  console.log('\nAll RLS isolation checks passed!');
}

run().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
