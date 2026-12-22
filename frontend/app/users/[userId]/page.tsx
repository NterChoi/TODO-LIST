import { Suspense } from "react";
import UserTodos from "./UserTodos";

// useParams()로 URL의 userId를 읽는 부분은 요청이 와야 알 수 있어서
// Next 16(cacheComponents)에선 <Suspense>로 감싸야 함
export default function UserTodosPage() {
  return (
    <Suspense fallback={<p className="p-4">불러오는 중...</p>}>
      <UserTodos />
    </Suspense>
  );
}
