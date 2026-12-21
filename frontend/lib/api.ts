const BASE_URL = "http://localhost:3000";

export const api = async (path: string, options: RequestInit = {}) => {
  // 1. fetch 보내기
  //    주소: BASE_URL + path
  //    옵션: ...options 펼치고, credentials: 'include',
  //          headers: { 'Content-Type': 'application/json' }

  const res = await fetch(BASE_URL + path, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  // 2. res.status가 204면 return null
  if (res.status === 204) return null;
  // 3. const data = await res.json();
  const data = await res.json();
  // 4. res.ok가 false면 throw new Error(data.message)
  if (res.ok === false) throw new Error(data.message);
  // 5. return data;
  return data;
};
