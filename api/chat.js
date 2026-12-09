// Vercel serverless proxy: POST /api/chat — lớp AI Gemini miễn phí, chuyên gia HSE
// chính của app (RAG-first, v5.13). Fast intent tra cứu xác định vẫn trả lời offline;
// mọi câu khác client tự động gọi endpoint này kèm ngữ cảnh truy hồi từ tài liệu app.
//
// Key lấy từ process.env.GEMINI_API_KEY (env var trên Vercel) — TUYỆT ĐỐI KHÔNG commit key,
// KHÔNG nhúng key vào template.html / content.json / index.html.
//
// Model (số liệu free tier đã kiểm chứng 09/12/2026 — giới hạn tính theo project, reset nửa
// đêm giờ Pacific, Google nói giới hạn không được đảm bảo và có thể đổi):
// - Chính: gemini-3.5-flash-lite — 15 RPM / 500 lượt/ngày.
// - Dự phòng: gemma-4-31b-it — 30 RPM / 14.400 lượt/ngày.
// - KHÔNG dùng Flash làm chính: chỉ 5 RPM / 20 lượt/ngày. Pro = 0 (không có free tier).
// - Số 1.500 lượt/ngày là số cũ giữa 2026, không dùng.
// Model có thể đổi bằng env var GEMINI_MODEL_PRIMARY / GEMINI_MODEL_FALLBACK.
//
// V5.13 RAG-first: AI là chuyên gia HSE chính cho mọi câu không khớp fast intent —
// client tự động gọi endpoint này kèm ngữ cảnh truy hồi (top 5 bản ghi, tổng tối đa
// ~12.000 ký tự). Guardrail: tối đa 30 lượt AI/ngày/phiên (sessionId do client gửi,
// dự phòng theo IP); ngữ cảnh tối đa 12.000 ký tự; câu hỏi tối đa 500 ký tự;
// timeout 8s (Vercel Hobby 10s); cache câu hỏi giống nhau trong bộ nhớ. V5.13.2: prompt siết thêm —
// đáp án phải đầy đủ số liệu trong ngữ cảnh (không tóm tắt bỏ số liệu) và liệt kê biện pháp kèm mã LNG-xxxx;
// maxOutputTokens 600 -> 1000 để đáp án đầy đủ có chỗ hiển thị. Thiếu key /
// 429 / hết quota -> trả cờ để client dùng danh sách offline dự phòng + ghi chú,
// V5.13.4: prompt thêm — trích dẫn TẤT CẢ tài liệu liên quan trong ngữ cảnh
// (không chỉ tài liệu đầu), không chuyển số lao động thành tỉ lệ, nêu cả tỉ lệ
// tổng hợp hai lớp khi hỏi tỉ lệ nhân sự; dữ liệu org làm rõ Nhơn Trạch/CELSE
// là số lao động, không phải tỉ lệ HSE (model live v5.13.3 đã bịa 1:100/1:130).
// V5.13.5: buildPrompt trình bày mỗi bản ghi thành một mục riêng "### Tài liệu
// N: <tiêu đề>" + prompt yêu cầu một mục riêng cho MỖI tài liệu liên quan —
// live v5.13.4 model vẫn chỉ dùng bản ghi đầu (LNG-0510) cho câu làm việc trên
// cao dù ngữ cảnh đã có LNG-0400 với biện pháp giàn giáo.
// không crash.
//
// Lưu ý triển khai (việc tay của parent, không thuộc bản này): đặt GEMINI_API_KEY trong
// Vercel Dashboard -> Project -> Settings -> Environment Variables, rồi redeploy.
// Chưa có key thì endpoint trả {ok:false, reason:'no_key'} và app vẫn chạy bằng bot offline.

const PRIMARY_MODEL = process.env.GEMINI_MODEL_PRIMARY || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = process.env.GEMINI_MODEL_FALLBACK || "gemma-4-31b-it";
const MAX_PER_SESSION_PER_DAY = 30;
const MAX_CONTEXT_CHARS = 12000;
const MAX_QUESTION_CHARS = 500;
const TIMEOUT_MS = 8000;
const CACHE_MAX = 100;

const SYSTEM_PROMPT =
  "Bạn là chuyên gia HSE (sức khỏe, an toàn, môi trường) cho dự án LNG Nghi Sơn, " +
  "trả lời bằng tiếng Việt, ngắn gọn, bám sát ngữ cảnh được cung cấp. Ngữ cảnh là " +
  "kết quả tìm kiếm gần đúng trong tài liệu của dự án — chỉ dùng phần ngữ cảnh thực " +
  "sự liên quan tới câu hỏi; nếu không có phần nào liên quan thì nói rõ nội dung này " +
  "không có trong tài liệu dự án rồi mới trả lời bằng kiến thức HSE chung (và ghi rõ " +
  "đó là kiến thức chung). Luôn trích dẫn nguồn (mã tài liệu LNG-xxxx nếu có trong " +
  "ngữ cảnh, hoặc ghi 'kiến thức HSE chung'). Nếu ngữ cảnh không đủ để trả lời chắc " +
  "chắn thì nói 'không rõ' và nêu rõ phần nào trong tài liệu có liên quan (nếu có). " +
  "TUYỆT ĐỐI không bịa tên người, ngày tháng, chứng chỉ, con số, số điều luật. " +
  "Khi ngữ cảnh có các con số, tỉ lệ, tên khu vực, đối chiếu hay căn cứ cụ thể liên quan tới câu hỏi, " +
  "phải đưa đủ các chi tiết đó vào câu trả lời, không tóm tắt bỏ số liệu. " +
  "Khi câu hỏi xin biện pháp, yêu cầu hay quy trình, trả lời bằng danh sách các biện pháp cụ thể, " +
  "mỗi biện pháp kèm mã tài liệu LNG-xxxx tương ứng có trong ngữ cảnh. " +
  "Trích dẫn TẤT CẢ các tài liệu trong ngữ cảnh có nội dung liên quan tới câu hỏi, " +
  "không chỉ tài liệu đầu tiên; mỗi nhóm biện pháp/nội dung ghi rõ mã tài liệu LNG-xxxx của nó. " +
  "Đáp án phải dùng và trích dẫn từng tài liệu trong ngữ cảnh có nội dung liên quan — " +
  "trình bày mỗi tài liệu trong một mục riêng ghi rõ mã LNG-xxxx của nó; không chỉ dùng tài liệu đầu tiên. " +
  "Không chuyển đổi số lao động thành tỉ lệ HSE hay bất kỳ tỉ lệ nào khác; chỉ trích số liệu đúng như trong ngữ cảnh. " +
  "Khi câu hỏi về tỉ lệ nhân sự và ngữ cảnh có cả hai lớp (chủ đầu tư + EPC/nhà thầu), tính và nêu cả tỉ lệ tổng hợp hai lớp.";

const usage = new Map(); // key -> {date, count}
const cache = new Map(); // norm(question) -> {date, answer, model}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function norm(s) {
  return String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
}

function clientKey(req, sessionId) {
  const ip =
    (req.headers && (req.headers["x-forwarded-for"] || req.headers["x-real-ip"]) || "")
      .toString()
      .split(",")[0]
      .trim() || "unknown-ip";
  return "s:" + (sessionId || "no-session") + "|ip:" + ip;
}

function overLimit(key) {
  const d = today();
  const rec = usage.get(key);
  if (!rec || rec.date !== d) {
    usage.set(key, { date: d, count: 1 });
    return false;
  }
  if (rec.count >= MAX_PER_SESSION_PER_DAY) return true;
  rec.count += 1;
  return false;
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch (e) {
      return {};
    }
  }
  return {};
}

function buildPrompt(question, context) {
  const ctx = (Array.isArray(context) ? context : [])
    .slice(0, 5)
    // v5.13.3: tran moi ban ghi 5.500 ky tu (truoc 2.400) — ban ghi trich doan
    // gio mang toi da 7 cua so x 750 + 200 tien to = 5.450 ky tu; tran tong
    // van la MAX_CONTEXT_CHARS 12.000 ky tu.
    // v5.13.5: moi ban ghi co tieu de tach bach "### Tai lieu N: <tieu de>" —
    // live v5.13.4 model chi dung ban ghi dau (LNG-0510) du prompt da yeu cau
    // trich tat ca; tach muc ro rang de model thay moi tai lieu la mot nguon
    // rieng phai dung, khong phai mot doan van lien tuc cua tai lieu dau.
    .map((c, i) => "### Tài liệu " + (i + 1) + ": " + String((c && c.title) || "") + "\n" + String((c && c.text) || "").slice(0, 5500))
    .join("\n\n");
  let parts = "";
  if (ctx) parts += "Ngữ cảnh từ tài liệu dự án:\n" + ctx + "\n\n";
  parts += "Câu hỏi: " + question;
  return parts.slice(0, MAX_CONTEXT_CHARS + MAX_QUESTION_CHARS + 200);
}

async function callGemini(model, key, prompt) {
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(model) +
    ":generateContent";
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1000 },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error("gemini http " + res.status);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  const text = (data && data.candidates && data.candidates[0] && data.candidates[0].content &&
    data.candidates[0].content.parts || [])
    .map((p) => p.text || "")
    .join("")
    .trim();
  return text;
}

function send(res, status, obj) {
  res.status(status).json(obj);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, reason: "method" });
  }
  const body = readBody(req);
  const question = String(body.question || "").trim().slice(0, MAX_QUESTION_CHARS);
  if (!question) return send(res, 200, { ok: false, reason: "empty" });

  const key = process.env.GEMINI_API_KEY || "";
  if (!key) return send(res, 200, { ok: false, reason: "no_key" });

  const ck = clientKey(req, String(body.sessionId || ""));
  if (overLimit(ck)) return send(res, 200, { ok: false, reason: "limit" });

  const nq = norm(question);
  const hit = cache.get(nq);
  if (hit && hit.date === today() && hit.answer) {
    return send(res, 200, { ok: true, answer: hit.answer, model: hit.model, cached: true });
  }

  const prompt = buildPrompt(question, body.context);
  let answer = "";
  let model = PRIMARY_MODEL;
  try {
    answer = await callGemini(PRIMARY_MODEL, key, prompt);
  } catch (e) {
    if (e && (e.status === 429 || (e.status >= 500 && e.status < 600))) {
      try {
        model = FALLBACK_MODEL;
        answer = await callGemini(FALLBACK_MODEL, key, prompt);
      } catch (e2) {
        return send(res, 200, { ok: false, reason: e2 && e2.status === 429 ? "quota" : "error" });
      }
    } else {
      return send(res, 200, { ok: false, reason: "error" });
    }
  }
  if (!answer) return send(res, 200, { ok: false, reason: "empty_answer" });

  if (cache.size >= CACHE_MAX) {
    const first = cache.keys().next().value;
    if (first) cache.delete(first);
  }
  cache.set(nq, { date: today(), answer, model });
  return send(res, 200, { ok: true, answer, model, cached: false });
};
