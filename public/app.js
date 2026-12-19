// 모든 페이지가 같이 쓰는 함수 모음
// 데이터는 Supabase(공용 저장소)에 있다. 그래서 다른 기기·다른 브라우저에서도 같은 보드가 보인다.
// 각 페이지는 이 파일보다 먼저 supabase-js(<script src=".../supabase.js">)를 불러와야 한다.

// ---------- Supabase 연결 ----------
// 공개 키(publishable)는 원래 웹페이지에 넣는 키다. 무엇을 할 수 있는지는 DB의 보안 규칙(RLS)이 정한다.
// 관리자 키(service_role / secret)는 절대 여기에 넣지 않는다.
const SUPABASE_URL = "https://zojbyetagicrqdjegnnj.supabase.co";
const SUPABASE_KEY = "sb_publishable_qfyYvfwznUD0frUHU30hmQ_YckFOibr";
const IMAGE_BUCKET = "card-images";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름 (DB도 이 6가지만 받는다)
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

// Supabase 오류를 화면에 보여 줄 한국어 메시지로 바꿔 던진다
function fail(error, fallback) {
  const text = error?.message || "";
  const known = [
    [/invalid login credentials/i, "이메일 또는 비밀번호가 맞지 않습니다."],
    [/email not confirmed/i, "가입 확인 메일의 링크를 먼저 눌러 주세요. 그다음 로그인할 수 있습니다."],
    [/already registered|already been registered/i, "이미 가입된 이메일입니다. 로그인 탭에서 들어오세요."],
    [/password should be at least|weak password/i, "비밀번호를 6자 이상으로 정해 주세요."],
    [/rate limit|too many/i, "요청이 너무 잦습니다. 잠시 뒤에 다시 해 주세요."],
    [/failed to fetch|network/i, "인터넷 연결을 확인해 주세요."],
    [/row-level security|permission denied/i, "권한이 없습니다."],
    [/exceeded the maximum allowed size|payload too large/i, "사진이 너무 큽니다."],
  ];
  const hit = known.find(([pattern]) => pattern.test(text));
  throw new Error(hit ? hit[1] : (fallback || "문제가 생겼습니다") + (text ? " (" + text + ")" : ""));
}

// ---------- 계정 ----------

// 가입. 확인 메일이 켜져 있으면 { needsConfirm: true }를 돌려준다(메일 링크를 눌러야 로그인됨)
async function signUp(email, password) {
  email = email.trim().toLowerCase();
  if (password.length < 6) throw new Error("비밀번호를 6자 이상으로 정해 주세요.");
  const { data, error } = await db.auth.signUp({
    email, password,
    options: { emailRedirectTo: new URL("login.html", location.href).href },
  });
  if (error) fail(error, "가입하지 못했습니다");
  // 이미 가입된 이메일이면 Supabase는 오류 대신 신원(identities)이 빈 사용자를 돌려준다
  if (data.user && data.user.identities?.length === 0) throw new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
  return { user: data.user, needsConfirm: !data.session };
}

async function signIn(email, password) {
  const { data, error } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) fail(error, "로그인하지 못했습니다");
  return { id: data.user.id, email: data.user.email };
}

async function signOut() {
  await db.auth.signOut();
}

// 로그인한 사람 { id, email } 또는 null
async function currentUser() {
  const { data } = await db.auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email } : null;
}

// ---------- 보드 ----------

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const { data, error } = await db.from("boards")
    .select("id, owner, title, description, created_at, cards(count)")
    .eq("owner", userId)
    .order("created_at", { ascending: false });
  if (error) fail(error, "보드를 불러오지 못했습니다");
  return data.map(({ cards, ...board }) => ({ ...board, card_count: cards[0]?.count ?? 0 }));
}

// 주인(owner)은 DB가 로그인한 사람으로 채운다
async function createBoard({ title, description }) {
  const { data, error } = await db.from("boards")
    .insert({ title, description: description || null })
    .select()
    .single();
  if (error) fail(error, "만들지 못했습니다");
  return data;
}

// 보드 지우기. 보드 주인만 지울 수 있다(DB 규칙). 보드의 카드도 함께 지워진다
async function deleteBoard(id) {
  const { data, error } = await db.from("boards").delete().eq("id", id).select("id");
  if (error) fail(error, "보드를 지우지 못했습니다");
  if (data.length === 0) throw new Error("보드 주인만 지울 수 있습니다");
}

// 없는 보드면 null
async function getBoard(id) {
  if (!UUID.test(id)) return null;
  const { data, error } = await db.from("boards").select().eq("id", id).maybeSingle();
  if (error) fail(error, "보드를 불러오지 못했습니다");
  return data;
}

// ---------- 카드 ----------

// 최근 300장만 돌려준다. 더 필요하면 "더 보기" 페이지 나누기를 붙인다
async function listCards(boardId) {
  const { data, error } = await db.from("cards")
    .select()
    .eq("board_id", boardId)
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) fail(error, "카드를 불러오지 못했습니다");
  return data;
}

// image는 줄인 사진(Blob) 또는 null. 사진은 저장소에 올리고 주소(image_url)만 카드에 저장한다
async function addCard({ board_id, author_name, content, color, image }) {
  let image_url = null;
  if (image) {
    const path = board_id + "/" + crypto.randomUUID() + ".jpg";
    const { error } = await db.storage.from(IMAGE_BUCKET).upload(path, image, { contentType: "image/jpeg" });
    if (error) fail(error, "사진을 올리지 못했습니다");
    image_url = db.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  const { data, error } = await db.from("cards")
    .insert({ board_id, author_name, content, color, image_url })
    .select()
    .single();
  if (error) fail(error, "붙이지 못했습니다");
  return data;
}

// 보드 주인만 지울 수 있다(DB 규칙). 지워진 게 없으면 주인이 아닌 것
async function deleteCard(id) {
  const { data, error } = await db.from("cards").delete().eq("id", id).select("id");
  if (error) fail(error, "지우지 못했습니다");
  if (data.length === 0) throw new Error("보드 주인만 지울 수 있습니다");
}

// 보드의 카드 변화를 실시간으로 받는다.
// onInsert(card): 새 카드 / onDelete(id): 지워진 카드 id / onStatus(live): 연결됐는지(true/false)
// 지우기 알림은 보드별로 거를 수 없어서 모든 보드의 것이 온다 → 화면에 없는 id는 무시하면 된다
function subscribeCards(boardId, { onInsert, onDelete, onStatus }) {
  return db.channel("cards-" + boardId)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "cards", filter: "board_id=eq." + boardId },
      payload => onInsert(payload.new))
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "cards" },
      payload => onDelete(payload.old.id))
    .subscribe(status => onStatus?.(status === "SUBSCRIBED"));
}

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}
