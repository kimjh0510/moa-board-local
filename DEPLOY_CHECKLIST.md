# 모아보드 배포 체크리스트 (수업 방식)

> **목표:** 링크를 받은 사람이 같은 보드를 보고, 붙인 카드가 모두의 화면에 나타나게 한다.
>
> **쓰는 것:** 코드는 **GitHub**, 사이트는 **Cloudflare Workers**, 데이터는 **Supabase**, 브라우저 작업은 **Aside**
>
> **표시:** `[사용자]`는 **직접 하셔야 하는 일**(로그인, 가입, 권한 허용 등)이에요. 표시가 없는 항목은 Claude가 해요.
> 체크(`[x]`)는 끝난 일이에요.

## 먼저 알아 둘 것

지금 모아보드는 모든 데이터를 **각자의 브라우저(localStorage)** 에만 저장해요.
그래서 **2단계까지만 하면 화면만 공유되고, 3단계(Supabase)까지 해야 데이터가 공유돼요.**

---

## 0단계 — 준비(내 컴퓨터)

- [x] Git 설치 확인 (2.55)
- [x] GitHub CLI(`gh`) 설치 확인, `kimjh0510` 계정으로 로그인돼 있음
- [x] Node.js·npm 설치 확인 (Node 24 / npm 11)
- [x] Wrangler(Cloudflare 배포 도구) 설치: `npm install -g wrangler` → 4.176.0
  - 참고: 실행하면 "`cf`가 새 기본 CLI"라는 경고가 뜨지만, Wrangler는 그대로 쓸 수 있어요. 수업 방식대로 Wrangler를 써요
- [x] Git 이름·이메일 설정 (이름 `kimjh0510`, 이메일 `…+kimjh0510@users.noreply.github.com` — GitHub 비공개용 주소)
- [x] `[사용자]` **Aside에서 Claude 연결 다시 로그인** — Aside **설정 → 모델 → 프로바이더 「Claude」** 줄 오른쪽 **⋯** 에서 재인증
  - 참고: Aside CLI는 기본으로 다른 프로필(u0)을 써요. 재인증한 **Jenny 프로필은 `--account u1`** 로 지정해야 동작해요
- [x] `[사용자]` **Cloudflare 가입 또는 로그인** — 이미 로그인돼 있음(Aside, Jenny 프로필)
- [x] `[사용자]` **Wrangler 권한 허용**
  - 화면: Aside 새 창의 Cloudflare 페이지 「Wrangler wants to access your account」 (Claude가 `wrangler login`을 실행하고 Aside로 열어 둠)
  - 할 일: 계정이 맞는지 확인하고 **Authorize(허용)** 클릭
  - 주의: 대기 시간이 2~3분이라 늦으면 실패해요. 그러면 Claude에게 다시 열어 달라고 하세요
  - 참고: Aside 에이전트로 열면 에이전트 전용 공간에 열려 안 보여요. **Aside 프로그램을 직접 실행해 여는 방식**이 보이는 창에 떠요
- [x] Wrangler 로그인 확인: `wrangler whoami` → `jennycomst@gmail.com` 계정으로 로그인됨

## 1단계 — GitHub에 코드 올리기

레포는 이미 있어요: `kimjh0510/moa-board-local`

- [x] 로컬에서 4개 페이지(`index` → `login` → `dashboard` → `board`)가 열리고 콘솔 오류가 없다
  - Aside로 자동 점검: 가입 → 보드 만들기 → 카드 붙이기까지 동작, 콘솔 오류 0개, 글꼴·CSS 적용, 없는 파일 요청(404) 0건. 점검용 데이터는 끝나고 지움
- [x] 파일 경로가 모두 상대 경로이고, 비밀 값(비밀번호, 키)이 코드에 없다
- [x] 바뀐 파일(체크리스트 등)을 커밋한다
- [ ] `main`에 push하고, GitHub 웹에서 올라간 것을 확인한다

## 2단계 — Cloudflare Workers로 사이트 올리기(화면 공유)

- [ ] 배포 설정 파일 `wrangler.jsonc` 만들기(이름 `moa-board`, 정적 파일 폴더 지정)
- [ ] 사이트에 올리지 않을 파일(`.git`, 문서, 설정 파일)을 빼는 설정
- [ ] `wrangler deploy`로 첫 배포 → `https://moa-board.<내 서브도메인>.workers.dev` 주소 받기
- [ ] `[사용자]` (처음 한 번) workers.dev **서브도메인 이름 정하기** — 물어보면 원하는 이름을 알려 주세요
- [ ] 배포 주소를 PC와 휴대폰에서 열어 보기, 디자인이 깨지지 않았는지 확인
- [ ] 설정 파일 커밋 → push
- [ ] (선택) `[사용자]` Cloudflare 대시보드에서 **GitHub 레포 연결**(Workers Builds) → 이후 push만 하면 자동 배포

## 3단계 — Supabase 연결(같이 쓰기)

### 준비
- [ ] `[사용자]` **Supabase 가입 또는 로그인**(GitHub 계정으로 로그인 가능)
- [ ] `[사용자]` **새 프로젝트 만들기** — 이름 `moa-board`, 지역 Seoul 또는 Tokyo, **DB 비밀번호는 직접 정해서 따로 보관**(Claude에게 알려 주지 마세요)
- [ ] 프로젝트 **URL**과 **anon(public) 키** 가져오기
- [ ] **service_role 키는 절대 코드에 넣지 않는다**(모든 보안 규칙을 무시하는 관리자 키)

### 데이터베이스
- [ ] `boards` 테이블: `id`, `owner`, `title`, `description`, `created_at`
- [ ] `cards` 테이블: `id`, `board_id`, `author_name`, `content`, `color`, `image_url`, `created_at`
- [ ] `cards`의 Realtime 켜기
- [ ] 사진용 Storage 버킷 만들기

### 보안 규칙(RLS) — 가장 중요
- [ ] 모든 테이블에서 RLS 켜기
- [ ] `boards`: 누구나 읽기 / 로그인한 사람만 만들기(owner = 본인) / 주인만 수정·삭제
- [ ] `cards`: 누구나 읽기, 누구나 붙이기 / **삭제는 보드 주인만**
- [ ] Storage: 누구나 읽기, 업로드는 이미지만, 크기 제한
- [ ] 확인: 로그아웃 상태에서 남의 카드 삭제를 시도하면 **실패**한다

### 코드 바꾸기
- [ ] Supabase JS 라이브러리 불러오기
- [ ] `app.js` 함수를 같은 이름으로 Supabase 호출로 바꾸기(`signUp`, `signIn`, `signOut`, `currentUser`, `listMyBoards`, `createBoard`, `getBoard`, `listCards`, `addCard`, `deleteCard`)
- [ ] 함수가 `async`가 되므로 부르는 곳에 `await` 붙이기
- [ ] 사진은 Storage에 올리고 `image_url`만 저장
- [ ] `board.html`의 `storage` 이벤트를 Realtime 구독으로 바꾸기
- [ ] 「이 브라우저에만 저장됩니다」 안내(`showSetupNotice`) 지우기, README 고치기
- [ ] 글자 수와 사진 크기 제한
- [ ] 커밋 → push → 다시 배포

## 4단계 — 실제로 같이 써 보기(최종 확인)

- [ ] PC에서 가입·로그인 → 보드 만들기 → 링크 복사
- [ ] `[사용자]` **휴대폰**(로그인하지 않은 상태)으로 링크 열기 → 같은 보드가 보인다
- [ ] `[사용자]` 휴대폰에서 카드 붙이기(글 + 사진) → PC에 **새로고침 없이** 나타난다
- [ ] PC(보드 주인)에서 카드 지우기 → 휴대폰에서도 사라진다
- [ ] 휴대폰에서는 카드를 지울 수 **없다**
- [ ] `[사용자]` 다른 사람 2~3명에게 링크를 보내 실제로 써 보게 한다

## 운영하면서 챙길 것
- [ ] 수정 흐름: 로컬 확인 → commit → push → 배포(자동 배포를 연결했다면 push만)
- [ ] Cloudflare·Supabase 무료 요금제의 한도와, Supabase를 오래 안 쓰면 일시 정지되는지를 요금제 페이지에서 확인
- [ ] 중요한 보드는 가끔 Supabase에서 데이터 백업
- [ ] (선택) 나만의 도메인 연결

---

## 한 장 요약 체크리스트

| 단계 | 할 일 | 누가 | 됐나? |
|---|---|---|---|
| **0. 준비** | Git·gh·Node 확인 | Claude | [x] |
| | Wrangler 설치, Git 이름·이메일 설정 | Claude | [x] |
| | Aside Claude 다시 로그인 | 사용자 | [x] |
| | Cloudflare 가입·로그인, Wrangler 권한 허용 | 사용자 | [x] |
| **1. GitHub** | 로컬 점검 → 커밋 → push | Claude | [ ] |
| **2. Cloudflare** | `wrangler.jsonc` 만들기 → `wrangler deploy` | Claude | [ ] |
| | workers.dev 서브도메인 이름 정하기(처음 한 번) | 사용자 | [ ] |
| | PC·휴대폰에서 배포 주소 열기 | Claude | [ ] |
| **3. Supabase** | 가입, 프로젝트 만들기(DB 비밀번호는 직접 보관) | 사용자 | [ ] |
| | 테이블·RLS·Storage·Realtime 설정 | Claude | [ ] |
| | `app.js`를 Supabase로 바꾸기 → 다시 배포 | Claude | [ ] |
| **4. 최종 확인** | PC와 휴대폰으로 같이 쓰기 시험 | 사용자 + Claude | [ ] |

> 2단계까지 하면 **화면만 공유**되고, 3단계까지 해야 **데이터가 공유**됩니다.
