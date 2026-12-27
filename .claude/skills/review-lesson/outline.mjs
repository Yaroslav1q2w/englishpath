import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const CONTENT = 'content'
const SOURCE_SECTIONS = new Set(['reading', 'listening', 'dialogue'])
const STOP = new Set(
  'the and but are was were you your his her she they them their our its this that these those with from for not does did very'.split(
    ' ',
  ),
)
const UK_STOP = new Set(
  'він вона вони воно мій моя моє мої твій твоя твої наш наша ваш ваша його їхній це що але для'.split(
    ' ',
  ),
)

function lessonFiles(args) {
  if (args.length > 0) {
    return args.map((arg) => {
      const match = /^([a-c][12])-u(\d\d)-l(\d\d)$/.exec(arg)
      return match
        ? join(CONTENT, match[1], `unit-${match[2]}`, `lesson-${match[3]}.json`)
        : arg
    })
  }
  return readdirSync(CONTENT, { recursive: true })
    .filter((path) => /lesson-\d\d\.json$/.test(path))
    .sort()
    .map((path) => join(CONTENT, path))
}

const unmark = (text) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

function tokens(text, lang) {
  const words = text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .split(/[^\p{L}']+/u)
    .filter((word) => word.length >= 3)
  return new Set(
    lang === 'en'
      ? words
          .filter((word) => !STOP.has(word))
          .map((word) => word.replace(/(ing|es|s)$/, '') || word)
      : words.filter((word) => !UK_STOP.has(word)).map((word) => word.slice(0, 5)),
  )
}

function similarity(a, b) {
  const shared = [...a].filter((token) => b.has(token)).length
  const union = new Set([...a, ...b]).size
  return { shared, score: union === 0 ? 0 : shared / union }
}

const isRepeat = (shared, score) =>
  (shared >= 3 && score >= 0.5) || (shared >= 2 && score >= 0.66)

function answerOf(set, item) {
  if (item.accepted) return item.accepted[0]
  if (item.options) return item.options.find(({ id }) => id === item.answer)?.text
  if (typeof item.answer === 'boolean') return String(item.answer)
  if (typeof item.answer === 'string') return item.answer
  if (item.sample) return `зразок: ${item.sample}`
  if (item.group) return set.groups?.find(({ id }) => id === item.group)?.title
  return ''
}

function promptOf(item) {
  if (item.left) return `${item.left} = ${item.right}`
  if (item.lines) return item.lines.join(' / ')
  const text = item.prompt ?? item.sentence ?? item.statement ?? item.uk ?? item.text
  const extra = [item.hint, item.cue, item.starter].filter(Boolean)
  return extra.length > 0 ? `${text} [${extra.join(' · ')}]` : text
}

function sentencesOf(set, item) {
  const out = []
  const add = (text, lang) => text && out.push({ text, lang })
  switch (set.type) {
    case 'fill_gap':
      add(item.sentence.replace('___', item.accepted[0]), 'en')
      break
    case 'choose': {
      const answer = item.options.find(({ id }) => id === item.answer)?.text ?? ''
      const promptLang = set.promptLang ?? 'en'
      const optionsLang = set.optionsLang ?? 'en'
      if (item.prompt.includes('___') && promptLang === optionsLang) {
        add(item.prompt.replace('___', answer), promptLang)
      } else {
        add(item.prompt, promptLang)
        add(answer, optionsLang)
      }
      break
    }
    case 'write_sentence':
      add(item.prompt, set.promptLang ?? 'uk')
      add(item.accepted[0], 'en')
      break
    case 'build_sentence':
      add(item.uk, 'uk')
      add(item.answer, 'en')
      break
    case 'true_false':
      add(item.statement, 'en')
      break
  }
  return out
}

function outline(file) {
  const lesson = JSON.parse(readFileSync(file, 'utf-8'))
  const totals = {}
  const counters = {}
  const items = []
  const lines = []

  for (const set of lesson.exercises) {
    counters[set.section] = (counters[set.section] ?? 0) + 1
    const setId = `${set.section}-${counters[set.section]}`
    totals[set.section] = (totals[set.section] ?? 0) + set.items.length
    const flags = []
    const size = set.items.length
    const tooShort = set.section !== 'test' && set.type !== 'order' && size < 4
    if (tooShort || size > 8 || (set.type === 'order' && size > 2)) {
      flags.push(`⚠ ${size} завдань у наборі`)
    }
    if (set.type === 'choose') {
      const places = set.items.map(
        (item) => item.options.findIndex(({ id }) => id === item.answer) + 1,
      )
      flags.push(`відповідь на місці: ${places.join(' ')}`)
    }
    lines.push(
      `\n${setId} · ${set.type} · «${set.title}» (${size})${set.bank ? ' · банк слів' : ''}`,
    )
    if (flags.length > 0) lines.push(`  ${flags.join(' · ')}`)
    set.items.forEach((item, index) => {
      const ref = `${setId}/${index + 1}`
      lines.push(`  ${index + 1}. ${promptOf(item)}  ⇒ ${answerOf(set, item)}`)
      for (const sentence of sentencesOf(set, item)) {
        items.push({
          ref,
          setId,
          section: set.section,
          ...sentence,
          tokens: tokens(sentence.text, sentence.lang),
        })
      }
    })
  }

  const practice = Object.entries(totals)
    .filter(([section]) => section !== 'test' && section !== 'extra')
    .reduce((sum, [, count]) => sum + count, 0)
  const textWords = unmark(lesson.reading.text).split(/\s+/).length

  console.log(`\n=== ${lesson.id} «${lesson.title}» · ${file}`)
  console.log(
    `minutes у файлі: ${lesson.minutes} · частин правила: ${lesson.grammar.points.length} · завдань практики: ${practice} · тесту: ${totals.test ?? 0} · додатково: ${totals.extra ?? 0}`,
  )
  console.log(
    `нових слів: ${lesson.newWords.length} · на повторення: ${lesson.reviewWords.length} · текст: ${textWords} слів · діалог: ${lesson.dialogue?.lines.length ?? 0} реплік`,
  )
  console.log(
    `за розділами: ${Object.entries(totals)
      .map(([section, count]) => `${section} ${count}`)
      .join(' · ')}`,
  )
  console.log(`правило: ${lesson.grammar.points.map(({ title }) => title).join(' | ')}`)
  console.log(lines.join('\n'))

  const repeats = []
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i]
      const b = items[j]
      if (a.setId === b.setId || a.lang !== b.lang) continue
      if (SOURCE_SECTIONS.has(a.section) && SOURCE_SECTIONS.has(b.section)) continue
      const { shared, score } = similarity(a.tokens, b.tokens)
      if (isRepeat(shared, score)) repeats.push({ a, b, score })
    }
  }

  const sources = [
    ...unmark(lesson.reading.text).split(/(?<=[.!?])\s+/),
    ...(lesson.dialogue?.lines.map(({ text }) => unmark(text)) ?? []),
  ].map((text) => ({ text, tokens: tokens(text, 'en') }))
  const fromText = []
  for (const item of items) {
    if (SOURCE_SECTIONS.has(item.section) || item.lang !== 'en') continue
    for (const source of sources) {
      const { shared, score } = similarity(item.tokens, source.tokens)
      if (shared >= 3 && score >= 0.6) fromText.push({ item, source, score })
    }
  }

  console.log('\n--- Схожі речення в різних наборах (перевір: та сама ситуація?)')
  if (repeats.length === 0) console.log('  немає')
  for (const { a, b, score } of repeats.sort((x, y) => y.score - x.score).slice(0, 30)) {
    console.log(`  ${score.toFixed(2)}  ${a.ref}: ${a.text}\n        ${b.ref}: ${b.text}`)
  }
  console.log('\n--- Завдання поза читанням і діалогом, схожі на речення з тексту чи діалогу')
  if (fromText.length === 0) console.log('  немає')
  for (const { item, source, score } of fromText.sort((x, y) => y.score - x.score)) {
    console.log(`  ${score.toFixed(2)}  ${item.ref}: ${item.text}\n        текст: ${source.text}`)
  }
}

for (const file of lessonFiles(process.argv.slice(2))) outline(file)
