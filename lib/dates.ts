/** YYYY-MM-DD를 화면에 쓰는 날짜로 바꾼다. Date를 거치지 않아 시간대의 영향을 받지 않는다. */
const parts = (key: string) => key.split('-').map(Number)

/** 12/28 */
export function shortDate(key: string): string {
  const [, month, day] = parts(key)
  return `${month}/${day}`
}

/** 12월 28일 */
export function longDate(key: string): string {
  const [, month, day] = parts(key)
  return `${month}월 ${day}일`
}
