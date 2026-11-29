import type {
  AllowedEmailRow,
  BellScheduleRow,
  ScheduleBaseRow,
  TeacherRow,
} from "@/types/database";

export const DEFAULT_BELL_SCHEDULE: BellScheduleRow[] = [
  { lesson_number: 1, start_time: "08:00", end_time: "08:40" },
  { lesson_number: 2, start_time: "08:50", end_time: "09:30" },
  { lesson_number: 3, start_time: "09:40", end_time: "10:20" },
  { lesson_number: 4, start_time: "10:40", end_time: "11:20" },
  { lesson_number: 5, start_time: "11:30", end_time: "12:10" },
  { lesson_number: 6, start_time: "12:20", end_time: "13:00" },
  { lesson_number: 7, start_time: "13:10", end_time: "13:50" },
];

export const SEED_TEACHERS: TeacherRow[] = [
  {
    "id": "00000000-0000-4000-8000-000000000001",
    "slug": "teacher-01",
    "full_name": "Учитель алгебры (каб. 17)",
    "subject": "Алгебра",
    "room": "17",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000002",
    "slug": "teacher-02",
    "full_name": "Учитель английского языка (каб. 18/9)",
    "subject": "Английский язык",
    "room": "18/9",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000003",
    "slug": "teacher-03",
    "full_name": "Учитель английского языка (каб. 18/Б)",
    "subject": "Английский язык",
    "room": "18/Б",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000004",
    "slug": "teacher-04",
    "full_name": "Учитель английского языка (каб. 2/9)",
    "subject": "Английский язык",
    "room": "2/9",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000005",
    "slug": "teacher-05",
    "full_name": "Учитель английского языка (каб. 8/9)",
    "subject": "Английский язык",
    "room": "8/9",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000006",
    "slug": "teacher-06",
    "full_name": "Учитель английского языка (каб. 8/Б)",
    "subject": "Английский язык",
    "room": "8/Б",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000007",
    "slug": "teacher-07",
    "full_name": "Учитель английского языка (каб. Б/9)",
    "subject": "Английский язык",
    "room": "Б/9",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000008",
    "slug": "teacher-08",
    "full_name": "Учитель биологии (каб. 1)",
    "subject": "Биология",
    "room": "1",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000009",
    "slug": "teacher-09",
    "full_name": "Учитель биологии (каб. 18/)",
    "subject": "Биология",
    "room": "18/",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000010",
    "slug": "teacher-10",
    "full_name": "Учитель вероятности и статистики (каб. 17)",
    "subject": "Вероятность и статистика",
    "room": "17",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000011",
    "slug": "teacher-11",
    "full_name": "Учитель географии (каб. 1)",
    "subject": "География",
    "room": "1",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000012",
    "slug": "teacher-12",
    "full_name": "Учитель геометрии (каб. 17)",
    "subject": "Геометрия",
    "room": "17",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000013",
    "slug": "teacher-13",
    "full_name": "Учитель ЕНГ (каб. 1)",
    "subject": "ЕНГ",
    "room": "1",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000014",
    "slug": "teacher-14",
    "full_name": "Учитель ИЗО (каб. 17)",
    "subject": "ИЗО",
    "room": "17",
    "email": null,
    "is_light_subject": true
  },
  {
    "id": "00000000-0000-4000-8000-000000000015",
    "slug": "teacher-15",
    "full_name": "Учитель ИЗО (каб. 20)",
    "subject": "ИЗО",
    "room": "20",
    "email": null,
    "is_light_subject": true
  },
  {
    "id": "00000000-0000-4000-8000-000000000016",
    "slug": "teacher-16",
    "full_name": "Учитель ИЗО (каб. 3)",
    "subject": "ИЗО",
    "room": "3",
    "email": null,
    "is_light_subject": true
  },
  {
    "id": "00000000-0000-4000-8000-000000000017",
    "slug": "teacher-17",
    "full_name": "Учитель ИЗО (каб. 9)",
    "subject": "ИЗО",
    "room": "9",
    "email": null,
    "is_light_subject": true
  },
  {
    "id": "00000000-0000-4000-8000-000000000018",
    "slug": "teacher-18",
    "full_name": "Учитель информатики (каб. 18)",
    "subject": "Информатика",
    "room": "18",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000019",
    "slug": "teacher-19",
    "full_name": "Учитель истории (каб. 21)",
    "subject": "История",
    "room": "21",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000020",
    "slug": "teacher-20",
    "full_name": "Учитель литературы (каб. 2)",
    "subject": "Литература",
    "room": "2",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000021",
    "slug": "teacher-21",
    "full_name": "Учитель литературы (каб. 22)",
    "subject": "Литература",
    "room": "22",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000022",
    "slug": "teacher-22",
    "full_name": "Учитель литературы (каб. 23)",
    "subject": "Литература",
    "room": "23",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000023",
    "slug": "teacher-23",
    "full_name": "Учитель математики (каб. 20)",
    "subject": "Математика",
    "room": "20",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000024",
    "slug": "teacher-24",
    "full_name": "Учитель математики (каб. 3)",
    "subject": "Математика",
    "room": "3",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000025",
    "slug": "teacher-25",
    "full_name": "Учитель математики (каб. 9)",
    "subject": "Математика",
    "room": "9",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000026",
    "slug": "teacher-26",
    "full_name": "Учитель музыки (каб. 1)",
    "subject": "Музыка",
    "room": "1",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000027",
    "slug": "teacher-27",
    "full_name": "Учитель музыки (каб. 17)",
    "subject": "Музыка",
    "room": "17",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000028",
    "slug": "teacher-28",
    "full_name": "Учитель музыки (каб. 18/)",
    "subject": "Музыка",
    "room": "18/",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000029",
    "slug": "teacher-29",
    "full_name": "Учитель музыки (каб. 2)",
    "subject": "Музыка",
    "room": "2",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000030",
    "slug": "teacher-30",
    "full_name": "Учитель музыки (каб. 22)",
    "subject": "Музыка",
    "room": "22",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000031",
    "slug": "teacher-31",
    "full_name": "Учитель музыки (каб. 8)",
    "subject": "Музыка",
    "room": "8",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000032",
    "slug": "teacher-32",
    "full_name": "Учитель музыки (каб. 9)",
    "subject": "Музыка",
    "room": "9",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000033",
    "slug": "teacher-33",
    "full_name": "Учитель профминимума (каб. 2)",
    "subject": "Профминимум",
    "room": "2",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000034",
    "slug": "teacher-34",
    "full_name": "Учитель профминимума (каб. 21)",
    "subject": "Профминимум",
    "room": "21",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000035",
    "slug": "teacher-35",
    "full_name": "Учитель профминимума (каб. 22)",
    "subject": "Профминимум",
    "room": "22",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000036",
    "slug": "teacher-36",
    "full_name": "Учитель профминимума (каб. 23)",
    "subject": "Профминимум",
    "room": "23",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000037",
    "slug": "teacher-37",
    "full_name": "Учитель профминимума (каб. 3)",
    "subject": "Профминимум",
    "room": "3",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000038",
    "slug": "teacher-38",
    "full_name": "Учитель профминимума (каб. 8)",
    "subject": "Профминимум",
    "room": "8",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000039",
    "slug": "teacher-39",
    "full_name": "Учитель профминимума (каб. 9)",
    "subject": "Профминимум",
    "room": "9",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000040",
    "slug": "teacher-40",
    "full_name": "Учитель «Разговоров о важном»",
    "subject": "Разговоры о важном",
    "room": null,
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000041",
    "slug": "teacher-41",
    "full_name": "Учитель «Разговоров о важном» (каб. 2)",
    "subject": "Разговоры о важном",
    "room": "2",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000042",
    "slug": "teacher-42",
    "full_name": "Учитель русского языка (каб. 2)",
    "subject": "Русский язык",
    "room": "2",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000043",
    "slug": "teacher-43",
    "full_name": "Учитель русского языка (каб. 22)",
    "subject": "Русский язык",
    "room": "22",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000044",
    "slug": "teacher-44",
    "full_name": "Учитель русского языка (каб. 23)",
    "subject": "Русский язык",
    "room": "23",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000045",
    "slug": "teacher-45",
    "full_name": "Учитель труда (каб. 20)",
    "subject": "Труд",
    "room": "20",
    "email": null,
    "is_light_subject": true
  },
  {
    "id": "00000000-0000-4000-8000-000000000046",
    "slug": "teacher-46",
    "full_name": "Учитель ФГ (каб. 20)",
    "subject": "ФГ",
    "room": "20",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000047",
    "slug": "teacher-47",
    "full_name": "Учитель физики (каб. 18)",
    "subject": "Физика",
    "room": "18",
    "email": null,
    "is_light_subject": false
  },
  {
    "id": "00000000-0000-4000-8000-000000000048",
    "slug": "teacher-48",
    "full_name": "Учитель физкультуры",
    "subject": "Физкультура",
    "room": null,
    "email": null,
    "is_light_subject": true
  }
];

export const SEED_SCHEDULE_BASE: ScheduleBaseRow[] = [
  {
    "id": "10000000-0000-4000-8000-000000000001",
    "class_name": "5А",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000002",
    "class_name": "5А",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000003",
    "class_name": "5А",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000004",
    "class_name": "5А",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000005",
    "class_name": "5А",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000006",
    "class_name": "5А",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000007",
    "class_name": "5А",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000008",
    "class_name": "5А",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000009",
    "class_name": "5А",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000010",
    "class_name": "5А",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000011",
    "class_name": "5А",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000012",
    "class_name": "5А",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000013",
    "class_name": "5А",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000014",
    "class_name": "5А",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000015",
    "class_name": "5А",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000016",
    "class_name": "5А",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000017",
    "class_name": "5А",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000018",
    "class_name": "5А",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000019",
    "class_name": "5А",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "ИЗО",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000015"
  },
  {
    "id": "10000000-0000-4000-8000-000000000020",
    "class_name": "5А",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000021",
    "class_name": "5А",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000022",
    "class_name": "5А",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000023",
    "class_name": "5А",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000024",
    "class_name": "5А",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Музыка",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000026"
  },
  {
    "id": "10000000-0000-4000-8000-000000000025",
    "class_name": "5А",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000026",
    "class_name": "5А",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000027",
    "class_name": "5А",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000028",
    "class_name": "5А",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000029",
    "class_name": "5А",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "ЕНГ",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000013"
  },
  {
    "id": "10000000-0000-4000-8000-000000000030",
    "class_name": "5А",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000031",
    "class_name": "5Б",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000032",
    "class_name": "5Б",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Математика",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000025"
  },
  {
    "id": "10000000-0000-4000-8000-000000000033",
    "class_name": "5Б",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000034",
    "class_name": "5Б",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000035",
    "class_name": "5Б",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000036",
    "class_name": "5Б",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000037",
    "class_name": "5Б",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000038",
    "class_name": "5Б",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000039",
    "class_name": "5Б",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000025"
  },
  {
    "id": "10000000-0000-4000-8000-000000000040",
    "class_name": "5Б",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000041",
    "class_name": "5Б",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000042",
    "class_name": "5Б",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000043",
    "class_name": "5Б",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000044",
    "class_name": "5Б",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000045",
    "class_name": "5Б",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000025"
  },
  {
    "id": "10000000-0000-4000-8000-000000000046",
    "class_name": "5Б",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Музыка",
    "room": "8",
    "teacher_id": "00000000-0000-4000-8000-000000000031"
  },
  {
    "id": "10000000-0000-4000-8000-000000000047",
    "class_name": "5Б",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000048",
    "class_name": "5Б",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000049",
    "class_name": "5Б",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000050",
    "class_name": "5Б",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Математика",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000023"
  },
  {
    "id": "10000000-0000-4000-8000-000000000051",
    "class_name": "5Б",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000023"
  },
  {
    "id": "10000000-0000-4000-8000-000000000052",
    "class_name": "5Б",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000053",
    "class_name": "5Б",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "ИЗО",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000015"
  },
  {
    "id": "10000000-0000-4000-8000-000000000054",
    "class_name": "5Б",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000055",
    "class_name": "5Б",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "ЕНГ",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000013"
  },
  {
    "id": "10000000-0000-4000-8000-000000000056",
    "class_name": "5Б",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000057",
    "class_name": "5Б",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000025"
  },
  {
    "id": "10000000-0000-4000-8000-000000000058",
    "class_name": "5Б",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000059",
    "class_name": "5Б",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000060",
    "class_name": "5Б",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000061",
    "class_name": "5В",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000062",
    "class_name": "5В",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000063",
    "class_name": "5В",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000064",
    "class_name": "5В",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000065",
    "class_name": "5В",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000066",
    "class_name": "5В",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000067",
    "class_name": "5В",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000068",
    "class_name": "5В",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000069",
    "class_name": "5В",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000070",
    "class_name": "5В",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Музыка",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000029"
  },
  {
    "id": "10000000-0000-4000-8000-000000000071",
    "class_name": "5В",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000072",
    "class_name": "5В",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000073",
    "class_name": "5В",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000074",
    "class_name": "5В",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000075",
    "class_name": "5В",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000076",
    "class_name": "5В",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000077",
    "class_name": "5В",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000078",
    "class_name": "5В",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000079",
    "class_name": "5В",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000080",
    "class_name": "5В",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Литература",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000020"
  },
  {
    "id": "10000000-0000-4000-8000-000000000081",
    "class_name": "5В",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000082",
    "class_name": "5В",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000083",
    "class_name": "5В",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000084",
    "class_name": "5В",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "ИЗО",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000015"
  },
  {
    "id": "10000000-0000-4000-8000-000000000085",
    "class_name": "5В",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000086",
    "class_name": "5В",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000087",
    "class_name": "5В",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000088",
    "class_name": "5В",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "ЕНГ",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000013"
  },
  {
    "id": "10000000-0000-4000-8000-000000000089",
    "class_name": "5В",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000090",
    "class_name": "5В",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Русский язык",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000042"
  },
  {
    "id": "10000000-0000-4000-8000-000000000091",
    "class_name": "6А",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000092",
    "class_name": "6А",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000093",
    "class_name": "6А",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000094",
    "class_name": "6А",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000095",
    "class_name": "6А",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000096",
    "class_name": "6А",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000097",
    "class_name": "6А",
    "day_of_week": 1,
    "lesson_number": 7,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000098",
    "class_name": "6А",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000099",
    "class_name": "6А",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000100",
    "class_name": "6А",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000101",
    "class_name": "6А",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000102",
    "class_name": "6А",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000103",
    "class_name": "6А",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "ИЗО",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000016"
  },
  {
    "id": "10000000-0000-4000-8000-000000000104",
    "class_name": "6А",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000105",
    "class_name": "6А",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Музыка",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000032"
  },
  {
    "id": "10000000-0000-4000-8000-000000000106",
    "class_name": "6А",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000107",
    "class_name": "6А",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000108",
    "class_name": "6А",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000109",
    "class_name": "6А",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000110",
    "class_name": "6А",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000111",
    "class_name": "6А",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000112",
    "class_name": "6А",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000113",
    "class_name": "6А",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000114",
    "class_name": "6А",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000115",
    "class_name": "6А",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000116",
    "class_name": "6А",
    "day_of_week": 4,
    "lesson_number": 7,
    "subject": "Профминимум",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000035"
  },
  {
    "id": "10000000-0000-4000-8000-000000000117",
    "class_name": "6А",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000118",
    "class_name": "6А",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000119",
    "class_name": "6А",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "ФГ",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000046"
  },
  {
    "id": "10000000-0000-4000-8000-000000000120",
    "class_name": "6А",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000121",
    "class_name": "6А",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000122",
    "class_name": "6А",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000123",
    "class_name": "6Б",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000124",
    "class_name": "6Б",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000125",
    "class_name": "6Б",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000126",
    "class_name": "6Б",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000127",
    "class_name": "6Б",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000128",
    "class_name": "6Б",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000129",
    "class_name": "6Б",
    "day_of_week": 1,
    "lesson_number": 7,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000130",
    "class_name": "6Б",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000131",
    "class_name": "6Б",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000132",
    "class_name": "6Б",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000133",
    "class_name": "6Б",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000134",
    "class_name": "6Б",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000135",
    "class_name": "6Б",
    "day_of_week": 2,
    "lesson_number": 7,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000136",
    "class_name": "6Б",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000137",
    "class_name": "6Б",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000138",
    "class_name": "6Б",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000139",
    "class_name": "6Б",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000140",
    "class_name": "6Б",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Профминимум",
    "room": "8",
    "teacher_id": "00000000-0000-4000-8000-000000000038"
  },
  {
    "id": "10000000-0000-4000-8000-000000000141",
    "class_name": "6Б",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Английский язык",
    "room": "8/Б",
    "teacher_id": "00000000-0000-4000-8000-000000000006"
  },
  {
    "id": "10000000-0000-4000-8000-000000000142",
    "class_name": "6Б",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000143",
    "class_name": "6Б",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000144",
    "class_name": "6Б",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000145",
    "class_name": "6Б",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "ИЗО",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000015"
  },
  {
    "id": "10000000-0000-4000-8000-000000000146",
    "class_name": "6Б",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Музыка",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000026"
  },
  {
    "id": "10000000-0000-4000-8000-000000000147",
    "class_name": "6Б",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000148",
    "class_name": "6Б",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "ФГ",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000046"
  },
  {
    "id": "10000000-0000-4000-8000-000000000149",
    "class_name": "6Б",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000150",
    "class_name": "6Б",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000151",
    "class_name": "6Б",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000152",
    "class_name": "6Б",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000153",
    "class_name": "6Б",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000154",
    "class_name": "6Б",
    "day_of_week": 5,
    "lesson_number": 7,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000155",
    "class_name": "6В",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000156",
    "class_name": "6В",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000157",
    "class_name": "6В",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000158",
    "class_name": "6В",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000159",
    "class_name": "6В",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000160",
    "class_name": "6В",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "ИЗО",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000014"
  },
  {
    "id": "10000000-0000-4000-8000-000000000161",
    "class_name": "6В",
    "day_of_week": 1,
    "lesson_number": 7,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000162",
    "class_name": "6В",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000163",
    "class_name": "6В",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000164",
    "class_name": "6В",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000165",
    "class_name": "6В",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000166",
    "class_name": "6В",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000167",
    "class_name": "6В",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000168",
    "class_name": "6В",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000169",
    "class_name": "6В",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Биология",
    "room": "18/",
    "teacher_id": "00000000-0000-4000-8000-000000000009"
  },
  {
    "id": "10000000-0000-4000-8000-000000000170",
    "class_name": "6В",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000171",
    "class_name": "6В",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000172",
    "class_name": "6В",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000173",
    "class_name": "6В",
    "day_of_week": 3,
    "lesson_number": 7,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000174",
    "class_name": "6В",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000175",
    "class_name": "6В",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000176",
    "class_name": "6В",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000177",
    "class_name": "6В",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000178",
    "class_name": "6В",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Английский язык",
    "room": "18/Б",
    "teacher_id": "00000000-0000-4000-8000-000000000003"
  },
  {
    "id": "10000000-0000-4000-8000-000000000179",
    "class_name": "6В",
    "day_of_week": 4,
    "lesson_number": 7,
    "subject": "Профминимум",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000037"
  },
  {
    "id": "10000000-0000-4000-8000-000000000180",
    "class_name": "6В",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000181",
    "class_name": "6В",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "ФГ",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000046"
  },
  {
    "id": "10000000-0000-4000-8000-000000000182",
    "class_name": "6В",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000183",
    "class_name": "6В",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Математика",
    "room": "3",
    "teacher_id": "00000000-0000-4000-8000-000000000024"
  },
  {
    "id": "10000000-0000-4000-8000-000000000184",
    "class_name": "6В",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000043"
  },
  {
    "id": "10000000-0000-4000-8000-000000000185",
    "class_name": "6В",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000021"
  },
  {
    "id": "10000000-0000-4000-8000-000000000186",
    "class_name": "6В",
    "day_of_week": 5,
    "lesson_number": 7,
    "subject": "Музыка",
    "room": "18/",
    "teacher_id": "00000000-0000-4000-8000-000000000028"
  },
  {
    "id": "10000000-0000-4000-8000-000000000187",
    "class_name": "7А",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000188",
    "class_name": "7А",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000189",
    "class_name": "7А",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000190",
    "class_name": "7А",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000191",
    "class_name": "7А",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000192",
    "class_name": "7А",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000193",
    "class_name": "7А",
    "day_of_week": 1,
    "lesson_number": 7,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000194",
    "class_name": "7А",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000195",
    "class_name": "7А",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000196",
    "class_name": "7А",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000197",
    "class_name": "7А",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000198",
    "class_name": "7А",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000199",
    "class_name": "7А",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000200",
    "class_name": "7А",
    "day_of_week": 2,
    "lesson_number": 7,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000201",
    "class_name": "7А",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "ИЗО",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000017"
  },
  {
    "id": "10000000-0000-4000-8000-000000000202",
    "class_name": "7А",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Информатика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000018"
  },
  {
    "id": "10000000-0000-4000-8000-000000000203",
    "class_name": "7А",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000204",
    "class_name": "7А",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000205",
    "class_name": "7А",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Музыка",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000027"
  },
  {
    "id": "10000000-0000-4000-8000-000000000206",
    "class_name": "7А",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000207",
    "class_name": "7А",
    "day_of_week": 3,
    "lesson_number": 7,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000208",
    "class_name": "7А",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000209",
    "class_name": "7А",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000210",
    "class_name": "7А",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000211",
    "class_name": "7А",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000212",
    "class_name": "7А",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000213",
    "class_name": "7А",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Профминимум",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000036"
  },
  {
    "id": "10000000-0000-4000-8000-000000000214",
    "class_name": "7А",
    "day_of_week": 4,
    "lesson_number": 7,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000215",
    "class_name": "7А",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000216",
    "class_name": "7А",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000217",
    "class_name": "7А",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000218",
    "class_name": "7А",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Вероятность и статистика",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000010"
  },
  {
    "id": "10000000-0000-4000-8000-000000000219",
    "class_name": "7А",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000220",
    "class_name": "7А",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000221",
    "class_name": "7Б",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000222",
    "class_name": "7Б",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000223",
    "class_name": "7Б",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000224",
    "class_name": "7Б",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000225",
    "class_name": "7Б",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000226",
    "class_name": "7Б",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000227",
    "class_name": "7Б",
    "day_of_week": 1,
    "lesson_number": 7,
    "subject": "ИЗО",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000014"
  },
  {
    "id": "10000000-0000-4000-8000-000000000228",
    "class_name": "7Б",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000229",
    "class_name": "7Б",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000230",
    "class_name": "7Б",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000231",
    "class_name": "7Б",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000232",
    "class_name": "7Б",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000233",
    "class_name": "7Б",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000234",
    "class_name": "7Б",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000235",
    "class_name": "7Б",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000236",
    "class_name": "7Б",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000237",
    "class_name": "7Б",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Информатика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000018"
  },
  {
    "id": "10000000-0000-4000-8000-000000000238",
    "class_name": "7Б",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Английский язык",
    "room": "Б/9",
    "teacher_id": "00000000-0000-4000-8000-000000000007"
  },
  {
    "id": "10000000-0000-4000-8000-000000000239",
    "class_name": "7Б",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Музыка",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000030"
  },
  {
    "id": "10000000-0000-4000-8000-000000000240",
    "class_name": "7Б",
    "day_of_week": 3,
    "lesson_number": 7,
    "subject": "Английский язык",
    "room": "2/9",
    "teacher_id": "00000000-0000-4000-8000-000000000004"
  },
  {
    "id": "10000000-0000-4000-8000-000000000241",
    "class_name": "7Б",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000242",
    "class_name": "7Б",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000243",
    "class_name": "7Б",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000244",
    "class_name": "7Б",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000245",
    "class_name": "7Б",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000246",
    "class_name": "7Б",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Профминимум",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000034"
  },
  {
    "id": "10000000-0000-4000-8000-000000000247",
    "class_name": "7Б",
    "day_of_week": 4,
    "lesson_number": 7,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000248",
    "class_name": "7Б",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000249",
    "class_name": "7Б",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000250",
    "class_name": "7Б",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000251",
    "class_name": "7Б",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000252",
    "class_name": "7Б",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000253",
    "class_name": "7Б",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Вероятность и статистика",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000010"
  },
  {
    "id": "10000000-0000-4000-8000-000000000254",
    "class_name": "7Б",
    "day_of_week": 5,
    "lesson_number": 7,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000255",
    "class_name": "7В",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Английский язык",
    "room": "2/9",
    "teacher_id": "00000000-0000-4000-8000-000000000004"
  },
  {
    "id": "10000000-0000-4000-8000-000000000256",
    "class_name": "7В",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000257",
    "class_name": "7В",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000258",
    "class_name": "7В",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000259",
    "class_name": "7В",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000260",
    "class_name": "7В",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Музыка",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000026"
  },
  {
    "id": "10000000-0000-4000-8000-000000000261",
    "class_name": "7В",
    "day_of_week": 1,
    "lesson_number": 7,
    "subject": "Разговоры о важном",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000041"
  },
  {
    "id": "10000000-0000-4000-8000-000000000262",
    "class_name": "7В",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000263",
    "class_name": "7В",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Английский язык",
    "room": "8/9",
    "teacher_id": "00000000-0000-4000-8000-000000000005"
  },
  {
    "id": "10000000-0000-4000-8000-000000000264",
    "class_name": "7В",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000265",
    "class_name": "7В",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000266",
    "class_name": "7В",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000267",
    "class_name": "7В",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000268",
    "class_name": "7В",
    "day_of_week": 2,
    "lesson_number": 7,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000269",
    "class_name": "7В",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "Информатика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000018"
  },
  {
    "id": "10000000-0000-4000-8000-000000000270",
    "class_name": "7В",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000271",
    "class_name": "7В",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000272",
    "class_name": "7В",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Английский язык",
    "room": "2/9",
    "teacher_id": "00000000-0000-4000-8000-000000000004"
  },
  {
    "id": "10000000-0000-4000-8000-000000000273",
    "class_name": "7В",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000274",
    "class_name": "7В",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000275",
    "class_name": "7В",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000276",
    "class_name": "7В",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000277",
    "class_name": "7В",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000278",
    "class_name": "7В",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000279",
    "class_name": "7В",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000280",
    "class_name": "7В",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000281",
    "class_name": "7В",
    "day_of_week": 4,
    "lesson_number": 7,
    "subject": "Профминимум",
    "room": "2",
    "teacher_id": "00000000-0000-4000-8000-000000000033"
  },
  {
    "id": "10000000-0000-4000-8000-000000000282",
    "class_name": "7В",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000283",
    "class_name": "7В",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000284",
    "class_name": "7В",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Вероятность и статистика",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000010"
  },
  {
    "id": "10000000-0000-4000-8000-000000000285",
    "class_name": "7В",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000286",
    "class_name": "7В",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000287",
    "class_name": "7В",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000288",
    "class_name": "7В",
    "day_of_week": 5,
    "lesson_number": 7,
    "subject": "ИЗО",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000014"
  },
  {
    "id": "10000000-0000-4000-8000-000000000289",
    "class_name": "7Г",
    "day_of_week": 1,
    "lesson_number": 1,
    "subject": "Разговоры о важном",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000040"
  },
  {
    "id": "10000000-0000-4000-8000-000000000290",
    "class_name": "7Г",
    "day_of_week": 1,
    "lesson_number": 2,
    "subject": "Английский язык",
    "room": "18/Б",
    "teacher_id": "00000000-0000-4000-8000-000000000003"
  },
  {
    "id": "10000000-0000-4000-8000-000000000291",
    "class_name": "7Г",
    "day_of_week": 1,
    "lesson_number": 3,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000292",
    "class_name": "7Г",
    "day_of_week": 1,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000293",
    "class_name": "7Г",
    "day_of_week": 1,
    "lesson_number": 5,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000294",
    "class_name": "7Г",
    "day_of_week": 1,
    "lesson_number": 6,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000295",
    "class_name": "7Г",
    "day_of_week": 1,
    "lesson_number": 7,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000296",
    "class_name": "7Г",
    "day_of_week": 2,
    "lesson_number": 1,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000297",
    "class_name": "7Г",
    "day_of_week": 2,
    "lesson_number": 2,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000298",
    "class_name": "7Г",
    "day_of_week": 2,
    "lesson_number": 3,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000299",
    "class_name": "7Г",
    "day_of_week": 2,
    "lesson_number": 4,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000300",
    "class_name": "7Г",
    "day_of_week": 2,
    "lesson_number": 5,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000301",
    "class_name": "7Г",
    "day_of_week": 2,
    "lesson_number": 6,
    "subject": "Музыка",
    "room": "22",
    "teacher_id": "00000000-0000-4000-8000-000000000030"
  },
  {
    "id": "10000000-0000-4000-8000-000000000302",
    "class_name": "7Г",
    "day_of_week": 2,
    "lesson_number": 7,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000303",
    "class_name": "7Г",
    "day_of_week": 3,
    "lesson_number": 1,
    "subject": "Труд",
    "room": "20",
    "teacher_id": "00000000-0000-4000-8000-000000000045"
  },
  {
    "id": "10000000-0000-4000-8000-000000000304",
    "class_name": "7Г",
    "day_of_week": 3,
    "lesson_number": 2,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000305",
    "class_name": "7Г",
    "day_of_week": 3,
    "lesson_number": 3,
    "subject": "Информатика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000018"
  },
  {
    "id": "10000000-0000-4000-8000-000000000306",
    "class_name": "7Г",
    "day_of_week": 3,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000307",
    "class_name": "7Г",
    "day_of_week": 3,
    "lesson_number": 5,
    "subject": "Литература",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000022"
  },
  {
    "id": "10000000-0000-4000-8000-000000000308",
    "class_name": "7Г",
    "day_of_week": 3,
    "lesson_number": 6,
    "subject": "ИЗО",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000017"
  },
  {
    "id": "10000000-0000-4000-8000-000000000309",
    "class_name": "7Г",
    "day_of_week": 4,
    "lesson_number": 1,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  },
  {
    "id": "10000000-0000-4000-8000-000000000310",
    "class_name": "7Г",
    "day_of_week": 4,
    "lesson_number": 2,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000311",
    "class_name": "7Г",
    "day_of_week": 4,
    "lesson_number": 3,
    "subject": "География",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000011"
  },
  {
    "id": "10000000-0000-4000-8000-000000000312",
    "class_name": "7Г",
    "day_of_week": 4,
    "lesson_number": 4,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000313",
    "class_name": "7Г",
    "day_of_week": 4,
    "lesson_number": 5,
    "subject": "Английский язык",
    "room": "18/9",
    "teacher_id": "00000000-0000-4000-8000-000000000002"
  },
  {
    "id": "10000000-0000-4000-8000-000000000314",
    "class_name": "7Г",
    "day_of_week": 4,
    "lesson_number": 6,
    "subject": "Профминимум",
    "room": "9",
    "teacher_id": "00000000-0000-4000-8000-000000000039"
  },
  {
    "id": "10000000-0000-4000-8000-000000000315",
    "class_name": "7Г",
    "day_of_week": 4,
    "lesson_number": 7,
    "subject": "Геометрия",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000012"
  },
  {
    "id": "10000000-0000-4000-8000-000000000316",
    "class_name": "7Г",
    "day_of_week": 5,
    "lesson_number": 1,
    "subject": "Алгебра",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000001"
  },
  {
    "id": "10000000-0000-4000-8000-000000000317",
    "class_name": "7Г",
    "day_of_week": 5,
    "lesson_number": 2,
    "subject": "Русский язык",
    "room": "23",
    "teacher_id": "00000000-0000-4000-8000-000000000044"
  },
  {
    "id": "10000000-0000-4000-8000-000000000318",
    "class_name": "7Г",
    "day_of_week": 5,
    "lesson_number": 3,
    "subject": "Физика",
    "room": "18",
    "teacher_id": "00000000-0000-4000-8000-000000000047"
  },
  {
    "id": "10000000-0000-4000-8000-000000000319",
    "class_name": "7Г",
    "day_of_week": 5,
    "lesson_number": 4,
    "subject": "Физкультура",
    "room": null,
    "teacher_id": "00000000-0000-4000-8000-000000000048"
  },
  {
    "id": "10000000-0000-4000-8000-000000000320",
    "class_name": "7Г",
    "day_of_week": 5,
    "lesson_number": 5,
    "subject": "Вероятность и статистика",
    "room": "17",
    "teacher_id": "00000000-0000-4000-8000-000000000010"
  },
  {
    "id": "10000000-0000-4000-8000-000000000321",
    "class_name": "7Г",
    "day_of_week": 5,
    "lesson_number": 6,
    "subject": "Биология",
    "room": "1",
    "teacher_id": "00000000-0000-4000-8000-000000000008"
  },
  {
    "id": "10000000-0000-4000-8000-000000000322",
    "class_name": "7Г",
    "day_of_week": 5,
    "lesson_number": 7,
    "subject": "История",
    "room": "21",
    "teacher_id": "00000000-0000-4000-8000-000000000019"
  }
];

// Стартовые записи для локального тестирования без подключения Supabase
export const DEFAULT_LOCAL_ALLOWED_EMAILS: AllowedEmailRow[] = [
  {
    email: "zavuch@lyceum41.ru",
    role: "admin",
    teacher_id: null,
    full_name: "Завуч (Администратор)",
  },
  {
    email: "rus23@lyceum41.ru",
    role: "teacher",
    teacher_id: "00000000-0000-4000-8000-000000000043",
    full_name: "Учитель русского языка (каб. 23)",
  },
  {
    email: "hist21@lyceum41.ru",
    role: "teacher",
    teacher_id: "00000000-0000-4000-8000-000000000019",
    full_name: "Учитель истории (каб. 21)",
  },
  {
    email: "fizra@lyceum41.ru",
    role: "teacher",
    teacher_id: "00000000-0000-4000-8000-000000000047",
    full_name: "Учитель физкультуры",
  },
];
