// 날짜 문자열 도우미
// 앱 안의 날짜는 모두 "YYYY-MM-DD", 달은 "YYYY-MM" 문자열로 다룬다.

// (2026, 12, 5) → "2026-12-05"
export const toDateString = (year: number, month: number, day: number) => {
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
};

// (2026, 13) → "2027-01", (2026, 0) → "2025-12" (넘치는 달은 Date가 연도를 맞춰 줌)
export const toMonthString = (year: number, month: number) => {
  return new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 7);
};

// 사용자 기준(로컬 시간) 오늘 → "2026-12-22"
export const getToday = () => {
  const now = new Date();
  return toDateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
};
