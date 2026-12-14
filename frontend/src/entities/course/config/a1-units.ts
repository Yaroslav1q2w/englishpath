import type { CourseUnit } from '../model/course-level'

export const A1_UNITS: CourseUnit[] = [
  { title: 'Привітання і знайомство', topic: 'am / is / are' },
  { title: 'Сім’я', topic: 'have / has, присвійні займенники' },
  { title: 'Речі навколо', topic: 'this / that, множина, a / an' },
  { title: 'Дім', topic: 'there is / there are, прийменники місця' },
  { title: 'Мій день', topic: 'Present Simple: ствердження' },
  {
    title: 'Робота і навчання',
    topic: 'Present Simple: питання й заперечення',
  },
  { title: 'Їжа і напої', topic: 'some / any, злічувані й незлічувані' },
  { title: 'Час, дні, місяці', topic: 'at / on / in, прислівники частоти' },
  { title: 'Хобі', topic: 'like + -ing, can / can’t' },
  { title: 'Місто і транспорт', topic: 'Наказовий спосіб' },
  { title: 'Покупки й одяг', topic: 'how much / how many, ціни' },
  { title: 'Минулі вихідні', topic: 'was / were' },
].map((unit) => ({ ...unit, lessons: [] }))
