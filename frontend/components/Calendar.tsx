import { Todo } from "@/lib/types";

type CalendarProps = {
  month: string;
  onChangeMonth: (month: string) => void;
  todos: Todo[];
  selectDate: string;
  onSelectDate: (date: string) => void;
};

export default function Calendar({
  month,
  onChangeMonth,
  todos,
  selectDate,
  onSelectDate,
}: CalendarProps) {
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const [y, m] = month.split("-").map(Number);
  const firstDay = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 = 일, 6 = 토
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate(); // 다음 달의 0일 = 이번 달의 마지막 날
  const toMonthString = (year: number, month: number) => {
    return new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 7);
  };

  const calendarArr = [];
  for (let i = 0; i < firstDay; i++) {
    calendarArr.push(null);
  }

  for (let i = 1; i <= lastDay; i++) {
    calendarArr.push(i);
  }
  return (
    <>
      <h1>
        {y}년 {m}월
      </h1>
      <button onClick={() => onChangeMonth(toMonthString(y, m - 1))}>◀</button>
      <button onClick={() => onChangeMonth(toMonthString(y, m + 1))}>▶</button>
      <div className="grid grid-cols-7">
        {WEEKDAYS.map((w) => (
          <div key={w}>{w}</div>
        ))}
        {calendarArr.map((day, index) => {
          const dayTodos = todos.filter((v) => {
            const [, , d] = v.date.split("-");
            const numberDay = Number(d);
            return day === numberDay;
          });
          const doneCount = dayTodos.filter((v) => v.isDone);
          return (
            <div key={index}>
              <div>{day}</div>
              {dayTodos.length > 0 && (
                <span>
                  {doneCount.length}/{dayTodos.length}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
