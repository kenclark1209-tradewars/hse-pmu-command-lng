// Vercel serverless proxy: POST /api/chat — lớp AI Gemini miễn phí, dự phòng SAU bot offline.
// Bot offline trong app luôn trả lời trước; chỉ khi bot không trả lời được (kind 'none')
// client mới gọi endpoint này qua nút "Hỏi AI (Gemini)".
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
// Guardrail: tối đa 10 lượt AI/ngày/phiên (sessionId do client gửi, dự phòng theo IP);
// ngữ cảnh tối đa 5.000 ký tự; câu hỏi tối đa 500 ký tự; timeout 8s (Vercel Hobby 10s);
// cache câu hỏi giống nhau trong bộ nhớ. Thiếu key / 429 / hết quota -> trả cờ để client
// dùng lại câu trả lời offline + ghi chú "lớp AI tạm hết lượt", không crash.
//
// Lưu ý triển khai (việc tay của parent, không thuộc bản này): đặt GEMINI_API_KEY trong
// Vercel Dashboard -> Project -> Settings -> Environment Variables, rồi redeploy.
// Chưa có key thì endpoint trả {ok:false, reason:'no_key'} và app vẫn chạy bằng bot offline.

const PRIMARY_MODEL = process.env.GEMINI_MODEL_PRIMARY || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = process.env.GEMINI_MODEL_FALLBACK || "gemma-4-31b-it";
const MAX_PER_SESSION_PER_DAY = 10;
const MAX_CONTEXT_CHARS = 5000;
const MAX_QUESTION_CHARS = 500;
const TIMEOUT_MS = 8000;
const CACHE_MAX = 100;

const SYSTEM_PROMPT =
  "Bạn là chuyên gia HSE (sức khỏe, an toàn, môi trường) cho dự án LNG Nghi Sơn. " +
  "Chỉ trả lời dựa trên ngữ cảnh được cung cấp và kiến thức HSE chung. " +
  "Trả lời bằng tiếng Việt, ngắn gọn. Luôn trích dẫn nguồn (mã tài liệu LNG-xxxx nếu có " +
  "trong ngữ cảnh, hoặc ghi 'kiến thức HSE chung'). Nếu không rõ thì nói không rõ. " +
  "Cấm bịa tên người, ngày tháng, chứng chỉ, số liệu.";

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
    .slice(0, 3)
    .map((c) => "- " + String((c && c.title) || "") + ": " + String((c && c.text) || "").slice(0, 1200))
    .join("\n");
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
      generationConfig: { temperature: 0.2, maxOutputTokens: 600 },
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
