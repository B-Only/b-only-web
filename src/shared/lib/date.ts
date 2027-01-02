import dayjs, { type ConfigType } from 'dayjs'
import 'dayjs/locale/ko'

dayjs.locale('ko')

/**
 * 날짜 · 시간 표기는 이 함수들로만 만들어요.
 * 기준: 노션 기획안 > B-Only UX 라이팅 가이드 (MVP) v0.5 "2. 날짜 · 시간", 정책서 P-표기-01
 * 화면에서 dayjs().format(...) 을 직접 쓰지 마세요.
 */

const isThisYear = (date: ConfigType, now: ConfigType = new Date()) =>
  dayjs(date).year() === dayjs(now).year()

const twelveHour = (date: ConfigType) => {
  const d = dayjs(date)
  return {
    d,
    period: d.hour() < 12 ? '오전' : '오후',
    hour: d.hour() % 12 === 0 ? 12 : d.hour() % 12,
  }
}

/** 약속(다가올 날) : 10/24 (토) */
export const formatDay = (date: ConfigType) => dayjs(date).format('M/D (dd)')

/** 조율 중 기간 : 10/18 ~ 10/31 (요일 없음) */
export const formatRange = (start: ConfigType, end: ConfigType) =>
  `${dayjs(start).format('M/D')} ~ ${dayjs(end).format('M/D')}`

/**
 * 확정된 약속의 D-day (P-표기-01)
 * - 14일 남았을 때부터 'D-14' … 'D-1', 당일은 '오늘'
 * - 15일 이상 남았거나 지난 날짜는 null → 날짜만 보여줘요
 * - 날짜 차이로만 세요 (자정에 하루씩 줄고, 시각은 따지지 않음)
 */
export const formatDday = (date: ConfigType, today: ConfigType = new Date()) => {
  const diff = dayjs(date).startOf('day').diff(dayjs(today).startOf('day'), 'day')
  if (diff < 0 || diff > 14) return null
  return diff === 0 ? '오늘' : `D-${diff}`
}

/** 확정된 약속 : 10/24 (토) · D-7 / 10/24 (토) · 오늘 / (15일 이상 남음) 10/24 (토) */
export const formatConfirmedDay = (date: ConfigType, today: ConfigType = new Date()) => {
  const dday = formatDday(date, today)
  return dday ? `${formatDay(date)} · ${dday}` : formatDay(date)
}

/** 모먼트 · 지난 기록 : 9월 20일 / 올해가 아니면 2025년 11월 8일 */
export const formatPastDay = (date: ConfigType, now: ConfigType = new Date()) =>
  dayjs(date).format(isThisYear(date, now) ? 'M월 D일' : 'YYYY년 M월 D일')

/** 카드의 다녀온 날 : 9월 20일 다녀옴 / 2025년 11월 8일 다녀옴 */
export const formatVisited = (date: ConfigType, now: ConfigType = new Date()) =>
  `${formatPastDay(date, now)} 다녀옴`

/**
 * 시각 : 오후 3:12 · 정각이면 오후 7시
 * ⚠️ 가이드 예시의 "밤"(오늘 밤 11:59 공개)은 몇 시부터인지 아직 안 정해져서 오전 · 오후만 써요
 */
export const formatTime = (date: ConfigType) => {
  const { d, period, hour } = twelveHour(date)
  return d.minute() === 0 ? `${period} ${hour}시` : `${period} ${hour}:${d.format('mm')}`
}

/** 채팅 보낸 시각 : 오후 6:44 (정각도 오후 6:00 처럼 분까지) */
export const formatChatTime = (date: ConfigType) => {
  const { d, period, hour } = twelveHour(date)
  return `${period} ${hour}:${d.format('mm')}`
}

/** 채팅 날짜 알약 : 10월 17일 (토) / 올해가 아니면 2025년 11월 8일 (토) */
export const formatChatDate = (date: ConfigType, now: ConfigType = new Date()) =>
  dayjs(date).format(isThisYear(date, now) ? 'M월 D일 (dd)' : 'YYYY년 M월 D일 (dd)')

/** 약관 시행일 : 2027.02.14 */
export const formatEffectiveDay = (date: ConfigType) => dayjs(date).format('YYYY.MM.DD')

/** 이번 주의 시작 (월요일 0시). 알림 묶음(오늘 · 이번 주 · 이전, P-목록-03)에도 써요 */
export const startOfThisWeek = (now: ConfigType = new Date()) => {
  const d = dayjs(now).startOf('day')
  return d.subtract((d.day() + 6) % 7, 'day')
}

/**
 * 알림 시간 : 방금 전 → 5분 전 → 1시간 전 → 2일 전(이번 주까지) → 6월 8일
 * 이번 주 = 월요일부터 (가이드에 시작 요일이 없어 월요일로 정했어요)
 */
export const formatNotificationTime = (date: ConfigType, now: ConfigType = new Date()) => {
  const d = dayjs(date)
  const n = dayjs(now)
  const minutes = n.diff(d, 'minute')
  if (minutes < 1) return '방금 전'
  if (minutes < 60) return `${minutes}분 전`
  const hours = n.diff(d, 'hour')
  if (hours < 24) return `${hours}시간 전`
  if (!d.isBefore(startOfThisWeek(now))) {
    return `${n.startOf('day').diff(d.startOf('day'), 'day')}일 전`
  }
  return formatPastDay(date, now)
}

/** 시작일부터 2주(14일) 날짜 목록. 약속 기간 고르기에 써요 (약속-01) */
export const twoWeeksFrom = (start: ConfigType) =>
  Array.from({ length: 14 }, (_, i) => dayjs(start).add(i, 'day').format('YYYY-MM-DD'))

export { dayjs }
