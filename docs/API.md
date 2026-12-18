# TODO-LIST API 명세서 (POST)

> 이 문서는 초안이다. 응답 모양(필드 이름, 메시지)은 구현하면서 바꿔도 된다. 대신 바꾸면 이 문서도 같이 고친다.

## 공통 규칙

| 항목 | 내용 |
|---|---|
| Base URL | `http://localhost:3000` |
| 요청 형식 | `Content-Type: application/json` (body가 있는 요청) |
| 인증 | 로그인 시 발급되는 `sid` 쿠키(httpOnly). 🔒 표시된 API는 쿠키가 없거나 만료되면 `401` |
| 에러 응답 모양 | 모든 에러는 `{ "message": "사람이 읽을 수 있는 설명" }` |
| 날짜 형식 | ISO 8601 문자열 (`"2026-12-18T00:59:27.000Z"`) |

### 상태 코드 기준

| 코드 | 언제 |
|---|---|
| `200 OK` | 성공 + 돌려줄 데이터 있음 |
| `201 Created` | 새로 **만들었을 때** (회원가입, 할 일 추가, 팔로우) |
| `204 No Content` | 성공했는데 돌려줄 게 없음 (로그아웃) |
| `400 Bad Request` | 입력값이 비었거나 형식이 틀림 |
| `401 Unauthorized` | 로그인 안 됨 / 아이디·비번 틀림 |
| `403 Forbidden` | 로그인은 했는데 권한이 없음 |
| `404 Not Found` | 대상이 없음 |
| `409 Conflict` | 이미 있음 (중복 아이디, 이미 팔로우 중) |
| `500` | 서버 내부 에러 (의도해서 보내는 코드가 아님) |

> ⚠️ 응답에 `passwordHash`는 **어떤 API에서도** 내보내지 않는다.

---

## 1. 회원가입 `POST /auth/signup` (#3)

**인증**: 불필요

**Request Body**
```json
{
  "username": "choi",
  "password": "1234"
}
```

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `username` | string | ✅ | 빈 문자열 불가, 최대 50자 (`VarChar(50)`) |
| `password` | string | ✅ | 빈 문자열 불가 |

**Response `201 Created`**
```json
{
  "id": 1,
  "username": "choi",
  "createdAt": "2026-12-18T00:59:27.000Z"
}
```

**Errors**

| 코드 | 상황 | body 예시 |
|---|---|---|
| 400 | username 또는 password가 없거나 빈 값 | `{ "message": "아이디와 비밀번호를 입력해주세요." }` |
| 400 | username 50자 초과 | `{ "message": "아이디는 50자 이하여야 합니다." }` |
| 409 | 이미 있는 username | `{ "message": "이미 사용 중인 아이디입니다." }` |

**처리 순서**: 입력 검증(400) → 중복 확인(409) → `bcrypt.hash` → `user.create` → 201

---

## 2. 로그인 `POST /auth/login` (#4)

**인증**: 불필요

**Request Body**
```json
{
  "username": "choi",
  "password": "1234"
}
```

| 필드 | 타입 | 필수 |
|---|---|---|
| `username` | string | ✅ |
| `password` | string | ✅ |

**Response `200 OK`**

Header:
```
Set-Cookie: sid=<랜덤 세션 ID>; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax
```
Body:
```json
{
  "id": 1,
  "username": "choi"
}
```

**Errors**

| 코드 | 상황 | body 예시 |
|---|---|---|
| 400 | 값이 비었음 | `{ "message": "아이디와 비밀번호를 입력해주세요." }` |
| 401 | 아이디가 없거나 비밀번호가 틀림 | `{ "message": "아이디 또는 비밀번호가 올바르지 않습니다." }` |

> 💡 아이디가 없을 때와 비번이 틀렸을 때 **같은 메시지**를 준다. 다르게 주면 "이 아이디는 가입돼 있구나"를 공격자에게 알려주게 된다.

**처리 순서**: 검증(400) → `user.findUnique` → `bcrypt.compare`(실패 시 401) → `crypto.randomBytes`로 세션 ID 생성 → `session.create`(expiresAt 포함) → `res.cookie` → 200

---

## 3. 로그아웃 `POST /auth/logout` (#4) 🔒

**Request Body**: 없음 (쿠키의 `sid`만 사용)

**Response `204 No Content`**

Header:
```
Set-Cookie: sid=; Max-Age=0   ← res.clearCookie("sid")
```
Body: 없음

**Errors**

| 코드 | 상황 |
|---|---|
| 401 | 쿠키 없음 / 세션 없음·만료 |

> 선택: 로그아웃은 이미 로그아웃된 상태에서 불러도 결과가 같다(멱등). 그래서 401 대신 그냥 204를 주는 설계도 많이 쓴다. 둘 중 하나로 정한다.

---

## 4. 할 일 추가 `POST /todos` (#6) 🔒

**Request Body**
```json
{
  "title": "Prisma 공부하기"
}
```

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `title` | string | ✅ | 공백만 있어도 빈 값으로 취급(`trim()`), 최대 200자 (`VarChar(200)`) |

> `userId`는 body로 **받지 않는다**. 로그인 미들웨어가 넣어준 `req.userId`를 쓴다. body로 받으면 남의 계정으로 할 일을 만들 수 있다.
> `isDone`도 받지 않는다. 기본값 `false`.

**Response `201 Created`**
```json
{
  "id": 10,
  "title": "Prisma 공부하기",
  "isDone": false,
  "createdAt": "2026-12-18T01:00:00.000Z",
  "updatedAt": "2026-12-18T01:00:00.000Z"
}
```

**Errors**

| 코드 | 상황 | body 예시 |
|---|---|---|
| 400 | title 없음/빈 값 | `{ "message": "제목을 입력해주세요." }` |
| 400 | 200자 초과 | `{ "message": "제목은 200자 이하여야 합니다." }` |
| 401 | 로그인 안 됨 | `{ "message": "로그인이 필요합니다." }` |

---

## 5. 팔로우 `POST /follows/:userId` (#8) 🔒

**Path Parameter**

| 이름 | 타입 | 설명 |
|---|---|---|
| `userId` | number | 팔로우할 사람의 id (URL에서는 문자열이므로 `Number()` 변환) |

**Request Body**: 없음 (팔로우하는 사람 = 로그인한 나 `req.userId`)

**Response `201 Created`**
```json
{
  "followerId": 1,
  "followingId": 2,
  "createdAt": "2026-12-18T01:00:00.000Z"
}
```

**Errors**

| 코드 | 상황 | body 예시 |
|---|---|---|
| 400 | `userId`가 숫자가 아님 | `{ "message": "잘못된 사용자 ID입니다." }` |
| 400 | 자기 자신을 팔로우 | `{ "message": "자기 자신은 팔로우할 수 없습니다." }` |
| 401 | 로그인 안 됨 | `{ "message": "로그인이 필요합니다." }` |
| 404 | 없는 사용자 | `{ "message": "사용자를 찾을 수 없습니다." }` |
| 409 | 이미 팔로우 중 | `{ "message": "이미 팔로우 중입니다." }` |

> 💡 409는 `@@id([followerId, followingId])` 복합키 덕분에 DB에서도 막힌다. 동시 요청이면 Prisma `P2002` 에러가 나므로 catch해서 409로 바꾼다.

---

## 명세서 한 개에 들어가는 것 (체크리스트)

새 API를 만들 때 아래를 먼저 채우고 코드를 짠다.

1. **Method + URL**: `POST /todos`
2. **인증 필요 여부**: 🔒
3. **입력**: Path Param / Query / Body 각각 무엇을, 어떤 타입으로, 필수인지, 규칙은 뭔지
4. **성공 응답**: 상태 코드 + body 예시
5. **실패 응답**: 상태 코드별 상황 + body 예시
6. (선택) **처리 순서**: 검증 → 권한 → 조회 → 저장 → 응답
