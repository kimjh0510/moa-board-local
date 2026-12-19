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
- [x] `main`에 push하고, GitHub 웹에서 올라간 것을 확인한다 (커밋 `87a44e7`, 레포는 공개(public))

## 2단계 — Cloudflare Workers로 사이트 올리기(화면 공유)

- [x] 배포 설정 파일 `wrangler.jsonc` 만들기(이름 `moa-board`, 정적 파일 폴더 `./public`)
- [x] 사이트에 올리지 않을 파일 빼기 — 사이트 파일 6개(`index`·`login`·`dashboard`·`board`.html, `app.js`, `style.css`)를 **`public/` 폴더로 옮겨** 그 폴더만 올림
  - 처음엔 `.assetsignore`로 빼려 했는데, Windows에서 `.git` 폴더 속 파일이 걸러지는지 확실하지 않아서 폴더를 나누는 방식으로 바꿈
  - 미리 점검(`wrangler deploy --dry-run`): 정확히 6개 파일만 올라감
- [x] `[사용자]` (처음 한 번) workers.dev **서브도메인 이름 정하기** → `jennycomst-49b.workers.dev`
  - 처음 배포 때 Wrangler가 `moa-board`로 자동 등록하려다 실패(이미 쓰는 이름) → Cloudflare **Workers & Pages** 화면 오른쪽 「Account details → Subdomain」에서 등록
- [x] `wrangler deploy`로 첫 배포 → **https://moa-board.jennycomst-49b.workers.dev**
  - 새 서브도메인은 보안 인증서(HTTPS) 준비에 1~2분 걸려요(그동안은 접속 오류)
- [x] 배포 주소 확인(PC, Aside)
  - 사이트 파일 6개만 열리고, 문서·설정·`.git` 파일은 모두 404
  - `login.html` → `/login`처럼 `.html` 없는 주소로 자동 이동(Cloudflare 기본 동작). `board.html?id=…` 링크도 id 유지됨
  - 실제 흐름 시험: 로그인 → 보드 만들기 → 카드 붙이기 → **다른 탭에 실시간 반영** → 주인이 지우기 → 다른 탭에서도 사라짐 → 없는 보드 안내 → 로그아웃, 콘솔 오류 0개 (시험 데이터는 지움)
  - `[사용자]` 휴대폰 확인은 4단계에서
- [x] 설정 파일 커밋 → push
- [ ] (선택) `[사용자]` Cloudflare 대시보드에서 **GitHub 레포 연결**(Workers Builds) → 이후 push만 하면 자동 배포

## 3단계 — Supabase 연결(같이 쓰기)

> **방식: Supabase 공식 플러그인.** 가입과 연결 허용만 직접 하고, 프로젝트 만들기부터 테이블·보안 규칙·키 가져오기까지는 Claude가 플러그인으로 해요.

### 준비
- [x] **Supabase 플러그인 설치** — Claude가 명령어로 설치: `claude plugin install supabase@claude-plugins-official` (Supabase 공식, 0.1.16)
- [x] **Supabase 로그인 확인** — Aside(Jenny 프로필)에서 이미 로그인돼 있음. 조직 「kimjh0510's Org」(무료 요금제, 기존 프로젝트 1개)
- [x] `[사용자]` **플러그인 연결 허용(MCP 인증)** — 처음 한 번(`/mcp` → supabase → Authorize)
- [x] 플러그인 연결 확인: 조직 「kimjh0510's Org」, 기존 프로젝트 1개(`todolevelup`, 일시 정지 상태)가 보임

### 프로젝트 만들기 (Claude)
- [x] 비용 확인: 조직은 무료 요금제(free)이고, 플러그인이 비용 확인 없이 만들었어요 = **0원**
- [x] 새 프로젝트 만들기 — 이름 `moa-board`, 지역 Seoul(ap-northeast-2), 프로젝트 ID `zojbyetagicrqdjegnnj`
- [x] 프로젝트 준비 완료 — 상태 `ACTIVE_HEALTHY`(바로 준비됨), Postgres 17
- [x] 프로젝트 **URL**과 **공개 키** 가져오기 — 공개용 키라 코드에 넣어도 돼요(보안은 RLS가 맡아요)
  - URL: `https://zojbyetagicrqdjegnnj.supabase.co`
  - 공개 키(publishable, 새 방식·권장): `sb_publishable_qfyYvfwznUD0frUHU30hmQ_YckFOibr`
  - (예전 방식 anon 키도 있지만 새 방식 키를 써요)
- [x] **service_role 키는 가져오지도, 코드에 넣지도 않는다** — 가져오지 않았어요(플러그인도 공개 키만 줘요)
- [x] Aside(Jenny 프로필)에서 Supabase 대시보드의 새 프로젝트 화면을 열어 둠
- 참고: 기존 프로젝트 `todolevelup`은 일시 정지 상태 그대로 둠

### 데이터베이스 (Claude, 플러그인으로 실행)
- [x] 테이블과 보안 규칙 SQL은 레포에도 파일로 남기기(`supabase/schema.sql`) — Supabase에는 migration `moa_board_schema`로 적용
- [x] `boards` 테이블: `id`, `owner`, `title`(1~60자), `description`(200자 이하), `created_at`
- [x] `cards` 테이블: `id`, `board_id`, `author_name`(1~20자), `content`(1~1000자), `color`(6가지 중 하나), `image_url`, `created_at`
  - 글자 수 제한을 DB에도 걸어서, 화면을 거치지 않고 보내도 막혀요
  - 보드를 지우면 그 보드의 카드도 함께 지워져요
- [x] `cards`의 Realtime 켜기
  - 참고: 카드 지우기 알림은 보드별로 거를 수 없고 카드 id만 와요 → 코드에서 id로 찾아 화면에서 지우기
- [x] 사진용 Storage 버킷 `card-images` 만들기 — 공개, 2MB 이하, jpeg·png·webp·gif만

### 보안 규칙(RLS) — 가장 중요 (Claude가 설정하고, 보안 점검 도구로도 확인)
- [x] 모든 테이블에서 RLS 켜기 + 접근 권한(grant)도 필요한 것만 주기
- [x] `boards`: 누구나 읽기 / 로그인한 사람만 만들기(owner = 본인) / 주인만 수정·삭제
- [x] `cards`: 누구나 읽기, 누구나 붙이기 / **삭제는 보드 주인만** / 고치기는 아무도 못 함
- [x] Storage: 누구나 읽기(공개 버킷), 업로드는 `card-images` 버킷에만, 이미지만, 2MB 이하
- [x] 확인: 보안 점검 도구(Security Advisor) **문제 0건**
- [x] 확인: 직접 시험 10가지 모두 예상대로 (시험 데이터는 모두 되돌림)
  - 주인 보드 만들기 ✅ / 주인 사칭 보드 만들기 ❌막힘 / 손님 보드 만들기 ❌막힘
  - 손님 카드 붙이기·읽기 ✅ / 손님 카드 지우기·고치기 ❌막힘
  - 다른 사용자가 남의 보드 카드 지우기·보드 고치기 → 0건 / 주인 카드 지우기 ✅
- 알아 둘 점(선택해서 나중에 보완):
  - 보드 목록 전체를 API로 훑어볼 수 있어요(보드 id를 몰라도). 보드 내용은 원래 링크로 공유하는 공개 정보라 지금은 그대로 둬요
  - 카드를 지워도 올린 사진 파일은 저장소에 남아요
  - 사진을 누구나 올릴 수 있어서, 남용되면 업로드 횟수 제한을 추가해야 해요

### 코드 바꾸기
- [x] Supabase JS 라이브러리 불러오기 — 4개 페이지에 `supabase-js@2.120.1`(버전 고정 + 무결성 해시)
- [x] `app.js` 함수를 같은 이름으로 Supabase 호출로 바꾸기(`signUp`, `signIn`, `signOut`, `currentUser`, `listMyBoards`, `createBoard`, `getBoard`, `listCards`, `addCard`, `deleteCard`) + 실시간 구독 `subscribeCards` 추가
- [x] 함수가 `async`가 되므로 부르는 곳에 `await` 붙이기(login·dashboard·board)
- [x] 사진은 Storage에 올리고 `image_url`만 저장(사진은 800px로 줄인 JPEG)
- [x] `board.html`의 `storage` 이벤트를 Realtime 구독으로 바꾸기 — 「실시간」 표시등이 연결 상태를 보여 줌
- [x] 「이 브라우저에만 저장됩니다」 안내(`showSetupNotice`) 지우기, README 고치기
- [x] 글자 수와 사진 크기 제한 — 화면 + DB 양쪽(사진 2MB)
- [x] 로컬 + 실제 Supabase로 시험(Aside): 로그인 → 보드 만들기 → 사진 카드 붙이기 → **다른 탭에 새로고침 없이 나타남** → 주인이 지우기 → 다른 탭에서도 사라짐 → 없는 보드 안내 → 로그아웃, 콘솔 오류 0개
  - 시험 계정·보드·카드는 지움. 시험 사진 1장(아주 작은 보라색 그림)은 SQL로 못 지워서 저장소에 남아 있음
- [x] `[사용자]` **가입 확인 메일 켜기/끄기 정하기** → **켜 둔 채로 둠**(2026-12-19 결정). 가입하면 메일 링크를 눌러야 로그인돼요. 필요해지면 아래 위치에서 끄면 돼요
  - 영향: 카드를 붙이는 손님은 가입이 필요 없어서 영향 없음. 보드를 만들 사람만 확인 메일을 받아야 함
  - 참고: Supabase 기본 메일 발송은 **조직 멤버 이메일로만** 보내져서, 켜 둔 채로는 다른 사람이 가입하기 어려워요
  - 위치: Authentication → **Sign In / Providers** 페이지(Email 패널이 아니라 그 뒤 페이지) → 맨 위 **User Signups** 칸의 네 번째 줄 **Confirm email** → 오른쪽 스위치 → 칸 아래 **Save changes**
  - 주의: 오른쪽 아래 「We've updated our Terms of Service」 알림 창이 스위치를 가리고 있으면 그 창의 **×**로 닫기
- [x] `[사용자]` **Supabase 로그인 설정에 배포 주소 등록**(Site URL·Redirect URL) — 확인: Site URL `https://moa-board.jennycomst-49b.workers.dev`, Redirect URL 1개 `https://moa-board.jennycomst-49b.workers.dev/**`, 저장됨
  - Claude가 세 가지 방법으로 시도했지만 막힘
    - Aside 에이전트: Jenny 프로필에서 Claude 로그인이 만료돼 있음
    - 화면 직접 입력: 다른 프로그램 창이 Aside 창을 덮고 있어서 입력 불가
    - Aside 직접 조작(REPL): 항상 시크릿 창이라 Supabase에 로그인돼 있지 않음(로그인 입력은 Claude가 하면 안 되는 일)
    - Supabase 플러그인에는 로그인 설정을 바꾸는 기능이 없음
  - 화면: Aside(Jenny)에 열어 둔 Supabase **Authentication → URL Configuration**
  - 할 일 ①: **Site URL** 칸의 `http://localhost:3000`을 지우고 `https://moa-board.jennycomst-49b.workers.dev` 입력 → 그 칸의 **Save**
  - 할 일 ②: 아래 **Redirect URLs**에서 **Add URL** → `https://moa-board.jennycomst-49b.workers.dev/**` 입력 → 저장
  - 왜: 가입 확인 메일·비밀번호 재설정 메일의 링크가 이 주소로 돌아오게 하는 설정이에요
- [x] 커밋 → push → 다시 배포 — Supabase 연결 코드가 첫 Cloudflare 배포에 함께 들어감

## 4단계 — 실제로 같이 써 보기(최종 확인)

> 가입·로그인은 내 이메일·비밀번호가 필요해서 직접 해야 해요. Claude는 화면을 열고, 결과를 DB에서 확인해요.

- [x] `[사용자]` **PC에서 가입** — Aside에 열어 둔 사이트 로그인 화면 → **회원가입** 탭 → 내 이메일·비밀번호(6자 이상) → 가입하기 (확인 메일 링크까지 완료)
  - 확인 메일이 켜져 있어서 「가입 확인 메일을 보냈습니다」가 떠요 → 메일함에서 Supabase 메일의 링크 클릭 → 사이트로 돌아와 자동 로그인(내 보드 화면)
  - 메일이 안 오면: Supabase 기본 메일은 조직 멤버 주소로만 갈 수 있어요 → Claude에게 알려 주기(확인 메일 끄기 또는 다른 방법)
- [x] `[사용자]` 보드 만들기 → 「Jenny's board」
- [x] Claude: DB에서 보드가 생겼는지 확인(주인 메일 확인 완료, 카드 0장), 휴대폰으로 열 QR 코드 만들어 대화에 보냄
  - 보드 링크: `https://moa-board.jennycomst-49b.workers.dev/board?id=3575a078-671f-4fef-9c73-c4e419cfe1a1`
- [x] `[사용자]` **휴대폰**(로그인하지 않은 상태)으로 링크 열기 → 같은 보드가 보인다 — 「재희」 카드가 붙어 있음
- [x] `[사용자]` 휴대폰에서 카드 붙이기(글 + 사진) → PC에 **새로고침 없이** 나타난다 — 사용자 확인 「휴대폰 테스트 오케이」
- [x] PC(보드 주인)에서 카드 지우기 → 휴대폰에서도 사라진다 — 사용자 확인 「카드는 삭제할 수 있네」, 「휴대폰 테스트 오케이」
- [x] 로그인 안 한 화면에서는 카드를 지울 수 **없다** — 로그인 안 한 브라우저에서 휴지통 없음 확인
- [x] 시험 중 발견한 문제 2개 고침 → 다시 배포(2026-12-19)
  - ① 로고를 눌러 첫 화면으로 가면, 로그인한 상태인데도 오른쪽 위가 「로그인」으로 보임 → 로그인했으면 「내 보드」로 보이게 함
  - ② 로그아웃 상태로 열어 둔 보드 화면은, 나중에 로그인해도 휴지통(삭제) 버튼이 안 생김(뒤로 가기로 돌아온 화면도 마찬가지) → 로그인·로그아웃하면 열린 화면에서도 바로 「내 보드」 표시와 휴지통 버튼이 생기고 사라지게 함
  - 확인: 배포 주소에서 시험 계정으로 재현 → 고친 뒤 다른 탭 로그인 시 휴지통 생김, 로그아웃 시 사라짐, 첫 화면 「내 보드」 (시험 데이터는 지움)
- [x] 기능 추가: 내 보드 화면에 보드 **「삭제」 버튼**(2026-12-19 요청)
  - 누르면 확인 창(「…보드를 지울까요? 보드 안의 카드 N장도 함께 지워집니다. 되돌릴 수 없습니다.」) → 보드와 카드가 함께 지워짐
  - 주인만 지울 수 있음(DB 규칙). 올린 사진 파일은 저장소에 남음
  - 확인: 시험 계정으로 버튼 3개가 한 줄에 들어감, 확인 창 문구, 지운 뒤 목록·개수·새로고침 후에도 사라짐, 카드도 함께 지워짐, 콘솔 오류 0개 → 다시 배포
- [x] `[사용자]` 다른 사람 2~3명에게 링크를 보내 실제로 써 보게 한다 — 사용자가 "해결됨"으로 마무리(2026-12-19)
- [x] 남은 시험 사진 1장 — 사용자가 "해결됨"으로 마무리. 확인해 보니 저장소에 그대로 있음(해 없음, 필요하면 Supabase Storage → card-images에서 지우기)

## 운영하면서 챙길 것
- [ ] 수정 흐름: 로컬 확인 → commit → push → 배포(자동 배포를 연결했다면 push만)
- [x] Cloudflare·Supabase 무료 요금제의 한도와, Supabase를 오래 안 쓰면 일시 정지되는지를 요금제 페이지에서 확인 (2026-12-19, 공식 문서 기준 — 바뀔 수 있음)

  | 항목 | 무료 한도 | 모아보드 지금 | 판단 |
  |---|---|---|---|
  | Cloudflare 정적 파일 요청 | **무제한** (Worker 코드를 실행하는 요청만 하루 10만 회 제한) | 정적 파일만 있음(Worker 코드 없음) | 걱정 없음 |
  | Cloudflare 파일 수 | 버전당 2만 개, 파일당 25MiB | 6개 | 걱정 없음 |
  | Supabase DB 크기 | 500MB | 12MB(대부분 기본 시스템 테이블) | 걱정 없음 |
  | Supabase 사진 저장소 | 1GB | 768바이트(시험 사진 1장) | 사진 1장 약 0.1MB → 약 1만 장 |
  | Supabase 내보내기 트래픽(egress) | 월 5GB(+캐시 5GB), 조직 전체 | 거의 0 | 사진 많은 보드를 여러 명이 자주 보면 가장 먼저 닿는 한도 |
  | 가입자(MAU) | 월 5만 명 | 1명 | 걱정 없음 |
  | 실시간 동시 연결 | 200개 | 보드 화면을 연 사람 수만큼 | 한 수업(수십 명)은 충분 |
  | 실시간 메시지 | 월 200만 개, 초당 100개 | 거의 0 | 걱정 없음 |
  | 무료 프로젝트 수 | 켜 둔 것 2개(일시 정지된 건 안 셈) | moa-board 1개 켜짐, todolevelup 정지 | 여유 있음 |
  | **일시 정지** | **1주일 동안 사용이 없으면 자동 정지**, 정지 후 90일 안에 복구 가능 | — | **가장 주의할 점** |

  - 일시 정지되면: 사이트(Cloudflare)는 열리지만 보드·카드를 못 불러와요("보드를 찾을 수 없습니다" 또는 오류). → Supabase 대시보드에서 프로젝트를 열고 **Restore** 누르면 몇 분 뒤 다시 동작
  - 무료 요금제는 한도를 넘어도 **요금이 청구되지 않고** 알림 메일 후 사용이 제한돼요
  - 출처: [Cloudflare Workers 한도](https://developers.cloudflare.com/workers/platform/limits/), [정적 파일 요금·한도](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Supabase 요금](https://supabase.com/pricing), [Supabase 결제 안내](https://supabase.com/docs/guides/platform/billing-on-supabase), [Supabase Realtime 한도](https://supabase.com/docs/guides/realtime/limits)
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
| **1. GitHub** | 로컬 점검 → 커밋 → push | Claude | [x] |
| **2. Cloudflare** | `wrangler.jsonc` 만들기 → `wrangler deploy` | Claude | [x] |
| | workers.dev 서브도메인 이름 정하기(처음 한 번) | 사용자 | [x] |
| | 배포 주소 열어 확인 (https://moa-board.jennycomst-49b.workers.dev) | Claude | [x] |
| **3. Supabase** | 플러그인 설치, 가입·로그인, 플러그인 연결 허용 | 사용자 + Claude | [x] |
| | 비용 0원 확인 → 프로젝트 만들기 → URL·공개 키 가져오기 | Claude | [x] |
| | 테이블·RLS·Storage·Realtime 설정 | Claude | [x] |
| | `app.js`를 Supabase로 바꾸기 + 시험 | Claude | [x] |
| | 가입 확인 메일 켜기/끄기 정하기 → 켜 둠 | 사용자 | [x] |
| | Supabase에 배포 주소 등록(Site URL·Redirect URL) | 사용자 | [x] |
| | 커밋 → push → 다시 배포 | Claude | [x] |
| **4. 최종 확인** | PC와 휴대폰으로 같이 쓰기 시험 | 사용자 + Claude | [x] |
| | 다른 사람 2~3명에게 링크 보내 써 보게 하기 | 사용자 | [x] |

> 2단계까지 하면 **화면만 공유**되고, 3단계까지 해야 **데이터가 공유**됩니다.
