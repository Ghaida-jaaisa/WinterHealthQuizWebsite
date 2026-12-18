// Checks that every exported Payload question and result is in Supabase, unchanged.
// Usage: node --env-file=.env.local scripts/verify-import.mjs questions.json results.json
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const [questionsFile, resultsFile] = process.argv.slice(2)
const docs = (file) => { const json = JSON.parse(readFileSync(file, 'utf8')); return Array.isArray(json) ? json : json.docs }
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
const sameTime = (a, b) => new Date(a).getTime() === new Date(b).getTime()
const problems = []

async function all(table, columns) {
  const rows = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(table).select(columns).not('legacy_id', 'is', null).range(from, from + 999)
    if (error) throw error
    rows.push(...data)
    if (data.length < 1000) return new Map(rows.map((row) => [row.legacy_id, row]))
  }
}

const questions = docs(questionsFile)
const qRows = await all('quiz_questions', 'legacy_id, prompt, topic, options, correct, created_at, updated_at')
for (const doc of questions) {
  const row = qRows.get(String(doc.id))
  if (!row) { problems.push(`question ${doc.id}: missing`); continue }
  const labels = doc.options.map((option) => option.label)
  if (row.prompt !== doc.prompt) problems.push(`question ${doc.id}: prompt differs`)
  if (row.topic !== doc.topic) problems.push(`question ${doc.id}: topic differs`)
  if (JSON.stringify(row.options) !== JSON.stringify(labels)) problems.push(`question ${doc.id}: options differ`)
  if (row.correct !== Number(doc.correct)) problems.push(`question ${doc.id}: correct answer differs`)
  if (!sameTime(row.created_at, doc.createdAt)) problems.push(`question ${doc.id}: createdAt differs`)
  if (!sameTime(row.updated_at, doc.updatedAt ?? doc.createdAt)) problems.push(`question ${doc.id}: updatedAt differs`)
}
if (qRows.size !== questions.length) problems.push(`questions: ${qRows.size} imported rows vs ${questions.length} exported`)

const results = docs(resultsFile)
const rRows = await all('quiz_results', 'legacy_id, attempt_key, score, total, created_at')
for (const doc of results) {
  const row = rRows.get(String(doc.id))
  if (!row) { problems.push(`result ${doc.id}: missing`); continue }
  if (row.attempt_key !== doc.attemptKey || row.score !== doc.score || row.total !== doc.total) problems.push(`result ${doc.id}: values differ`)
  if (!sameTime(row.created_at, doc.createdAt)) problems.push(`result ${doc.id}: createdAt differs`)
}
if (rRows.size !== results.length) problems.push(`results: ${rRows.size} imported rows vs ${results.length} exported`)

// The quiz serves the oldest 15 questions; Payload ordered by createdAt, then id.
const payloadOrder = [...questions].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).slice(0, 15).map((doc) => String(doc.id))
const { data: served, error } = await db.from('quiz_questions').select('legacy_id').order('created_at').order('id').limit(15)
if (error) throw error
if (JSON.stringify(served.map((row) => row.legacy_id)) !== JSON.stringify(payloadOrder)) problems.push('quiz order differs from Payload order')

console.log(`questions: ${questions.length} exported, ${qRows.size} in Supabase`)
console.log(`results:   ${results.length} exported, ${rRows.size} in Supabase`)
console.log(problems.length ? `FAILED:\n- ${problems.join('\n- ')}` : 'OK: counts, ids, timestamps, text, options, answers and quiz order all match')
process.exit(problems.length ? 1 : 0)
