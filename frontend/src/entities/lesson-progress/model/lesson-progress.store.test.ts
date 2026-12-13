import {
  recordLessonResult,
  useLessonProgressStore,
} from './lesson-progress.store'

describe('recordLessonResult', () => {
  beforeEach(() => {
    useLessonProgressStore.setState({ bestPercentByLesson: {} })
  })

  it('keeps the best result of a lesson', () => {
    recordLessonResult('a2-u01-l01', 72)
    recordLessonResult('a2-u01-l01', 90)
    recordLessonResult('a2-u01-l01', 81)

    expect(useLessonProgressStore.getState().bestPercentByLesson).toEqual({
      'a2-u01-l01': 90,
    })
  })
})
