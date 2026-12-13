import {
  type Lesson,
  type LessonSummary,
  type PublicExercise,
  type PublicLesson,
  type PublicReadingQuestion,
  type Task,
  type Word,
  lessonTasks,
  sentenceWords,
} from '@englishpath/domain'

export function toPublicLesson(
  lesson: Lesson,
  reviewWords: Word[],
): PublicLesson {
  const questions: PublicReadingQuestion[] = []
  const exercises: PublicExercise[] = []
  for (const { taskId, task } of lessonTasks(lesson)) {
    if (task.type === 'reading_question') {
      const { type, question, options } = task
      questions.push({ type, taskId, question, options })
    } else {
      exercises.push(toPublicExercise(taskId, task))
    }
  }

  return {
    id: lesson.id,
    level: lesson.level,
    unit: lesson.unit,
    lesson: lesson.lesson,
    title: lesson.title,
    intro: lesson.intro,
    studyTip: lesson.studyTip,
    newWords: lesson.newWords,
    reviewWords,
    grammar: lesson.grammar,
    reading: {
      title: lesson.reading.title,
      text: lesson.reading.text,
      questions,
    },
    exercises,
  }
}

export function toLessonSummary(lesson: Lesson): LessonSummary {
  return {
    id: lesson.id,
    level: lesson.level,
    unit: lesson.unit,
    lesson: lesson.lesson,
    title: lesson.title,
    intro: lesson.intro,
    wordCount: lesson.newWords.length,
    taskCount: lessonTasks(lesson).length,
  }
}

function toPublicExercise(
  taskId: string,
  task: Exclude<Task, { type: 'reading_question' }>,
): PublicExercise {
  switch (task.type) {
    case 'choose_translation':
      return {
        type: task.type,
        taskId,
        wordId: task.wordId,
        options: task.options,
      }
    case 'match_pairs':
      return { type: task.type, taskId, wordIds: task.wordIds }
    case 'fill_gap':
      return {
        type: task.type,
        taskId,
        sentence: task.sentence,
        hint: task.hint,
      }
    case 'build_sentence':
      return {
        type: task.type,
        taskId,
        uk: task.uk,
        words: hideOrder(sentenceWords(task.answer)),
      }
  }
}

// Alphabetical rather than random, so the response can be cached.
export function hideOrder(words: string[]): string[] {
  const sorted = [...words].sort((a, b) => a.localeCompare(b, 'en'))
  const isAnswer = sorted.every((word, index) => word === words[index])
  return isAnswer ? sorted.reverse() : sorted
}
