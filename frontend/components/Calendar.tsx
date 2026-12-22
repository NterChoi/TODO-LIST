import { getToday, toDateString, toMonthString } from "@/lib/date";
import { Todo } from "@/lib/types";

type CalendarProps = {
  month: string;
  onChangeMonth: (month: string) => void;
  onToday: () => void;
  todos: Todo[];
  selectDate: string;
  onSelectDate: (date: string) => void;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// 일요일(0) 빨강, 토요일(6) 파랑
const weekendColor = (dayOfWeek: number) => {
  if (dayOfWeek === 0) return "text-red-500";
  if (dayOfWeek === 6) return "text-blue-500";
  return "";
};

export default function Calendar({
  month,
  onChangeMonth,
  onToday,
  todos,
  selectDate,
  onSelectDate,
}: CalendarProps) {
  const [y, m] = month.split("-").map(Number);
  const firstDay = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 = 일, 6 = 토
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate(); // 다음 달의 0일 = 이번 달의 마지막 날
  const today = getToday();

  const calendarArr: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) {
    calendarArr.push(null);
  }

  for (let i = 1; i <= lastDay; i++) {
    calendarArr.push(i);
  }

  return (
    <section className="rounded-xl border border-gray-500/40 p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">
          {y}년 {m}월
        </h1>
        <div className="flex gap-1">
          <button
            className="rounded border border-gray-500/40 px-3 py-1 hover:bg-gray-500/20"
            onClick={() => onChangeMonth(toMonthString(y, m - 1))}
          >
            ◀
          </button>
          <button
            className="rounded border border-gray-500/40 px-3 py-1 hover:bg-gray-500/20"
            onClick={onToday}
          >
            오늘
          </button>
          <button
            className="rounded border border-gray-500/40 px-3 py-1 hover:bg-gray-500/20"
            onClick={() => onChangeMonth(toMonthString(y, m + 1))}
          >
            ▶
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w, i) => (
          <div key={w} className={`text-sm font-semibold ${weekendColor(i)}`}>
            {w}
          </div>
        ))}

        {calendarArr.map((day, index) => {
          // 앞 빈칸
          if (day === null) return <div key={index} />;

          const date = toDateString(y, m, day);
          const dayTodos = todos.filter((v) => v.date === date);
          const doneCount = dayTodos.filter((v) => v.isDone).length;
          const isAllDone =
            dayTodos.length > 0 && doneCount === dayTodos.length;
          const isSelected = date === selectDate;
          const isToday = date === today;

          return (
            <button
              key={index}
              onClick={() => onSelectDate(date)}
              className={`flex h-16 flex-col items-center rounded p-1 ${
                isSelected ? "bg-blue-500 text-white" : "hover:bg-gray-500/20"
              }`}
            >
              <span
                className={`${isSelected ? "" : weekendColor(index % 7)} ${
                  isToday ? "font-bold underline" : ""
                }`}
              >
                {day}
              </span>
              {dayTodos.length > 0 && (
                <span
                  className={`mt-1 rounded px-1 text-xs ${
                    isAllDone ? "bg-green-500 text-white" : "bg-gray-500/30"
                  }`}
                >
                  {doneCount}/{dayTodos.length}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
