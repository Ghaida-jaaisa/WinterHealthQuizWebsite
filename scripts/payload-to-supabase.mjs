// Turns the Payload JSON exports into one SQL file for Supabase.
// Usage: node scripts/payload-to-supabase.mjs questions.json results.json > import.sql
// The SQL runs in one transaction, skips rows already imported (by legacy_id),
// and aborts with no changes if any exported row is missing afterwards.
import { readFileSync } from 'node:fs'

const [questionsFile, resultsFile] = process.argv.slice(2)
if (!questionsFile || !resultsFile) {
  console.error('Usage: node scripts/payload-to-supabase.mjs questions.json results.json > import.sql')
  process.exit(1)
}

function load(file) {
  const json = JSON.parse(readFileSync(file, 'utf8'))
  const docs = Array.isArray(json) ? json : json.docs
  if (!Array.isArray(docs)) throw new Error(`${file}: expected a Payload response with "docs"`)
  // A paginated export would silently drop rows, so refuse it.
  if (typeof json.totalDocs === 'number' && json.totalDocs !== docs.length) {
    throw new Error(`${file}: has ${docs.length} of ${json.totalDocs} documents; export with ?pagination=false`)
  }
  return docs
}

const text = (value) => `'${String(value).replaceAll("'", "''")}'`
const time = (value) => {
  if (Number.isNaN(Date.parse(value))) throw new Error(`invalid date: ${value}`)
  return `${text(value)}::timestamptz`
}

const questions = load(questionsFile).map((doc) => {
  const options = (doc.options ?? []).map((option) => option?.label)
  if (doc.id == null || typeof doc.prompt !== 'string' || !['health', 'road'].includes(doc.topic) ||
    options.length !== 4 || options.some((label) => typeof label !== 'string') ||
    !['0', '1', '2', '3'].includes(String(doc.correct))) {
    throw new Error(`question ${doc.id}: unexpected shape`)
  }
  return `(${text(doc.id)}, ${text(doc.prompt)}, ${text(doc.topic)}, array[${options.map(text).join(', ')}], ${Number(doc.correct)}, ${time(doc.createdAt)}, ${time(doc.updatedAt ?? doc.createdAt)})`
})

const results = load(resultsFile).map((doc) => {
  if (doc.id == null || typeof doc.attemptKey !== 'string' || !Number.isInteger(doc.score) || !Number.isInteger(doc.total)) {
    throw new Error(`result ${doc.id}: unexpected shape`)
  }
  return `(${text(doc.id)}, ${text(doc.attemptKey)}, ${doc.score}, ${doc.total}, ${time(doc.createdAt)})`
})

const ids = (rows) => rows.map((row) => row.slice(1, row.indexOf(',')))
const insert = (table, columns, rows) => rows.length
  ? `insert into public.${table} (${columns}) values\n  ${rows.join(',\n  ')}\non conflict (legacy_id) do nothing;\n`
  : ''
const check = (table, rows) => rows.length
  ? `  if (select count(*) from public.${table} where legacy_id = any(array[${ids(rows).join(', ')}])) <> ${rows.length} then
    raise exception '${table}: not every exported row is present';
  end if;\n`
  : ''

process.stdout.write(`-- ${questions.length} questions, ${results.length} results from Payload
begin;
${insert('quiz_questions', 'legacy_id, prompt, topic, options, correct, created_at, updated_at', questions)}${insert('quiz_results', 'legacy_id, attempt_key, score, total, created_at', results)}do $$ begin
${check('quiz_questions', questions)}${check('quiz_results', results)}end $$;
commit;
`)
console.error(`Wrote SQL for ${questions.length} questions and ${results.length} results.`)
