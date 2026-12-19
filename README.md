# 모아보드 (MOA BOARD) — 함께 붙이는 카드 보드

**사이트 주소: https://moa-board.jennycomst-49b.workers.dev**

보드 주인이 보드를 만들고, 링크를 받은 사람이 가입 없이 카드(이름·내용·사진·색)를 붙입니다. 보드와 카드는 Supabase(공용 저장소)에 저장되어 어느 기기에서 열어도 같은 보드가 보이고, 누가 카드를 붙이거나 지우면 보고 있는 모든 화면에 새로고침 없이 나타납니다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `public/index.html` | 첫 화면. 소개와 「보드 만들기」 버튼 |
| `public/login.html` | 이메일·비밀번호로 가입하고 로그인 |
| `public/dashboard.html` | 로그인한 사람의 보드 목록, 새 보드 만들기, 링크 복사, 로그아웃 |
| `public/board.html?id=보드id` | 보드 화면. 카드를 보고 붙인다. 보드 주인은 카드를 지운다. 실시간 반영 |
| `public/app.js` | 모든 페이지가 같이 쓰는 함수: Supabase 연결, 계정 · 보드 · 카드 · 사진 저장, 실시간 구독, 알림, 시간 표시 |
| `public/style.css` | 모든 페이지의 디자인. 색과 글꼴은 맨 위 `:root`에서 바꾼다 |
| `supabase/schema.sql` | Supabase에 만든 테이블, 보안 규칙(RLS), 사진 저장소, 실시간 설정 |
| `wrangler.jsonc` | Cloudflare Workers 배포 설정(`public/` 폴더를 올린다) |
| `DEPLOY_CHECKLIST.md` | 배포 체크리스트(GitHub + Cloudflare Workers + Supabase) |

## Supabase

- 프로젝트: `moa-board` (서울), 주소와 공개 키는 `app.js` 맨 위에 있다.
- 공개 키(publishable)는 웹페이지에 넣는 키다. 무엇을 할 수 있는지는 보안 규칙이 정한다.
- 보안 규칙: 보드·카드는 누구나 읽기, 카드는 누구나 붙이기, 보드 만들기는 로그인한 사람만, 카드 지우기는 보드 주인만.
- 관리자 키(service_role / secret)는 코드에 넣지 않는다.

## 내 컴퓨터에서 열기

- 이 폴더에서 `python -m http.server 8000 --directory public` 을 실행하고 `http://localhost:8000` 을 연다.
- 사이트 파일은 모두 `public/` 폴더에 있다. 배포할 때도 이 폴더만 올린다.
- 인터넷이 연결돼 있어야 한다(Supabase와 supabase-js를 인터넷에서 불러온다).

## 알아 둘 한계

- 보드는 최근 카드 300장까지만 보여 준다.
- 카드를 지워도 올린 사진 파일은 저장소에 남는다.
- 가입 없이 누구나 카드와 사진을 올릴 수 있어서, 남용되면 횟수 제한을 붙여야 한다.
