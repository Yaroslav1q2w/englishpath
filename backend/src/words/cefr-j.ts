import { join } from 'node:path'
import { Level, type PartOfSpeech, type Word } from '@englishpath/domain'
import { CONTENT_DIR } from '../content/lesson-files.js'

export const CEFR_J_FILE = join(CONTENT_DIR, 'words', 'cefr-j-1.5.csv')

export type DraftWord = Pick<Word, 'id' | 'word' | 'partOfSpeech'> & {
  level: Level
}
type Entry = Omit<DraftWord, 'id'>

const PARTS_OF_SPEECH: Partial<Record<string, PartOfSpeech>> = {
  noun: 'noun',
  verb: 'verb',
  'be-verb': 'verb',
  'do-verb': 'verb',
  'have-verb': 'verb',
  'modal auxiliary': 'verb',
  adjective: 'adj',
  adverb: 'adv',
  pronoun: 'pron',
  preposition: 'prep',
  'infinitive-to': 'prep',
  conjunction: 'conj',
  determiner: 'det',
  number: 'num',
  interjection: 'interj',
}

// The British spelling usually comes last; in these entries it comes first.
const BRITISH_SPELLING_FIRST = new Set([
  'a.m./A.M./am/AM',
  'adviser/advisor',
  'archaeologist/archeologist',
  'check-in counter/check-in',
  'check-in desk/check-in',
  'connection/connexion',
  'disc jockey/disk jockey',
  'doctor/Dr./Dr',
  'draft/draught',
  'email/e-mail/E-mail',
  'glamorous/glamourous',
  'gram/gramme',
  'high-tech/hi-tech',
  'hip hop/hip-hop/hiphop',
  'install/instal',
  'jail/gaol',
  'kilogram/kilogramme',
  'license/licence',
  'mama/mamma',
  'medieval/mediaeval',
  'modal verb/modal',
  'mommy/mommie',
  'OK/okay',
  'onto/on to',
  'p.m./P.M./pm/PM',
  'penfriend/pen friend',
  'T-shirt/tee-shirt',
])

export function parseCefrJ(csv: string): DraftWord[] {
  const [, ...rows] = csv.trim().split(/\r?\n/)
  const entries = rows
    .map((row, index) => parseRow(row, index + 2))
    .filter(({ word }) => !isContractionFragment(word))
  return withIds(mergeRepeated(entries))
}

function parseRow(row: string, line: number): Entry {
  const [headword, pos = '', cefr] = row.split(',', 3)
  const partOfSpeech = PARTS_OF_SPEECH[pos]
  const level = Level.safeParse(cefr)
  if (!partOfSpeech || !level.success) {
    throw new Error(`Invalid CEFR-J row at line ${line}: ${row}`)
  }
  return { word: britishSpelling(headword), partOfSpeech, level: level.data }
}

function britishSpelling(headword: string): string {
  const spellings = headword.split('/')
  return BRITISH_SPELLING_FIRST.has(headword)
    ? spellings[0]
    : spellings[spellings.length - 1]
}

function isContractionFragment(word: string): boolean {
  return word.startsWith("'")
}

function mergeRepeated(entries: Entry[]): Entry[] {
  const easiest = new Map<string, Entry>()
  for (const entry of entries) {
    const key = `${entry.word}/${entry.partOfSpeech}`
    const known = easiest.get(key)
    if (!known || entry.level < known.level) {
      easiest.set(key, entry)
    }
  }
  return [...easiest.values()]
}

function withIds(entries: Entry[]): DraftWord[] {
  const timesUsed = new Map<string, number>()
  return entries.map((entry) => {
    const id = `${slug(entry.word)}-${entry.partOfSpeech}`
    const count = (timesUsed.get(id) ?? 0) + 1
    timesUsed.set(id, count)
    return { id: count === 1 ? id : `${id}-${count}`, ...entry }
  })
}

function slug(word: string): string {
  return word
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[̀-ͯ'.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
}
