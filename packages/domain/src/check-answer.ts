import type { Answer, Task } from './task.js'

/**
 * Typed text without the differences that don't make an answer wrong:
 * case, extra spaces, punctuation at the end, the kind of apostrophe.
 */
export function normalizeText(text: string): string {
  throw new Error(`Not implemented: normalizeText("${text}")`)
}

/** Whether the answer to a task is correct. An answer of another type is never correct. */
export function checkAnswer(task: Task, answer: Answer): boolean {
  throw new Error(`Not implemented: checkAnswer(${task.type}, ${answer.type})`)
}
