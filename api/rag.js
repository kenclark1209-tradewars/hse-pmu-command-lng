// Server-side RAG retrieval over api/rag-index.json (59 procedures + legal + forms).
// BM25 with Vietnamese diacritic folding, title/section boost, HSE synonym expansion,
// per-document diversity cap. No external backend; index ships with the function.
const index = require("./rag-index.json");

const STOP = new Set(("và là của các cho trong được với một những có không khi tại theo về để từ " +
  "này đó thì mà ở ra vào lên xuống như sau trước giữa qua lại còn cũng đã sẽ đang bị bởi vì " +
  "nên nếu hoặc hay cùng mỗi mọi người việc làm gì nào sao bao nhiêu thế nào ai đâu khi nào " +
  "anh chị em tôi mình bạn hãy cho biết hỏi quy định").split(" "));

// Synonym / abbreviation expansion (folded forms)
const SYN = {
  scafftag: ["scafftag", "the gian giao", "kiem tra gian giao"],
  gian: ["gian giao"], giao: ["gian giao"],
  start: ["start", "trao doi phan tich rui ro", "hop dau ca", "tbm"],
  ptw: ["ptw", "giay phep lam viec", "permit"],
  jsa: ["jsa", "phan tich an toan cong viec"],
  swms: ["swms", "bien phap thi cong an toan"],
  ppe: ["ppe", "phuong tien bao ve ca nhan", "bao ho lao dong"],
  dung: ["dung viec", "stop work", "ngung viec"],
  cao: ["lam viec tren cao", "do cao"],
  han: ["khong gian han che", "confined"],
  che: ["khong gian han che"],
  cau: ["nang ha", "can cau", "thiet bi nang"],
  nang: ["nang ha", "thiet bi nang"],
  dien: ["an toan dien", "khoa cach ly", "loto"],
  loto: ["loto", "khoa cach ly", "lockout"],
  chay: ["phong chay", "pccc", "chua chay"],
  pccc: ["pccc", "phong chay chua chay"],
  dao: ["dao tao", "huan luyen", "dao dat", "ho dao", "sat lo"],
  tao: ["dao tao", "huan luyen"],
  suc: ["suc khoe", "kham suc khoe"],
  hoa: ["hoa chat", "msds", "sds"],
  thai: ["chat thai", "moi truong"],
  nuoc: ["nuoc thai", "moi truong"],
  khi: ["khi thai", "moi truong", "lng"],
  lng: ["lng", "khi hoa long"],
  nha: ["nha thau", "nha thau phu"],
  thau: ["nha thau", "nha thau phu"],
  su: ["su co", "ung pho khan cap"],
  khan: ["khan cap", "ung pho"],
  cap: ["khan cap", "ung pho"],
  quyen: ["dung viec", "stop work", "quyen dung"],
  mat: ["khong an toan", "mat an toan"],
  dat: ["dao dat", "ho dao"],
  khoang: ["khong gian han che"],
  lel: ["lel", "gioi han chay no", "lower explosive", "nong do khi chay", "do khi"],
  chayno: ["lel", "gioi han chay no"],
  no: ["chay no", "lel"],
  viec: ["dung viec", "stop work"],
  ngung: ["dung viec", "stop work", "ngung viec"],
  tham: ["tham quyen dung viec", "stop work authority"],
};

function fold(s) {
  return String(s || "").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}
function tokens(s) {
  return fold(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w));
}

// Precompute folded text + doc lengths once per instance.
const CH = index.chunks;
const N = CH.length;
const df = new Map();
const chunkTf = new Array(N);
const chunkLen = new Array(N);
let totalLen = 0;
for (let i = 0; i < N; i++) {
  const c = CH[i];
  // Title + section repeated for boost via term frequency.
  const toks = tokens(c.t + " " + c.t + " " + c.s + " " + c.s + " " + c.x);
  const tf = new Map();
  for (const w of toks) tf.set(w, (tf.get(w) || 0) + 1);
  chunkTf[i] = tf;
  chunkLen[i] = toks.length;
  totalLen += toks.length;
  for (const w of tf.keys()) df.set(w, (df.get(w) || 0) + 1);
}
const avgLen = totalLen / Math.max(N, 1);
const foldedText = CH.map((c) => fold(c.x).replace(/\s+/g, " "));

function idf(w) {
  const n = df.get(w) || 0;
  return Math.log(1 + (N - n + 0.5) / (n + 0.5));
}

// retrieve(question, {maxChunks, maxChars, perDoc}) -> [{chunk, score}]
function retrieve(question, opts) {
  const o = Object.assign({ maxChunks: 16, maxChars: 48000, perDoc: 5 }, opts || {});
  const qToks = tokens(question);
  // Weighted query terms: original 1.0, synonym-expanded 0.55, bigrams 1.6
  const weights = new Map();
  const add = (w, wt) => weights.set(w, Math.max(weights.get(w) || 0, wt));
  for (const w of qToks) {
    add(w, 1);
    for (const syn of SYN[w] || []) for (const sw of tokens(syn)) add(sw, 0.55);
  }
  const foldedQ = fold(question);
  const scores = new Float64Array(N);
  const k1 = 1.4, b = 0.65;
  for (const [w, wt] of weights) {
    const idfv = idf(w);
    if (idfv <= 0) continue;
    for (let i = 0; i < N; i++) {
      const tf = chunkTf[i].get(w);
      if (!tf) continue;
      scores[i] += wt * idfv * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * chunkLen[i] / avgLen));
    }
  }
  // Phrase bonus: exact folded phrase fragments from question present in chunk title/section
  const phrases = [];
  for (let i = 0; i + 1 < qToks.length; i++) phrases.push(qToks[i] + " " + qToks[i + 1]);
  if (/dung|ngung|stop work/.test(foldedQ)) phrases.push("dung viec", "stop work", "quy tac vang", "ngung viec", "ngung su dung", "thong bao hanh vi", "dieu kien khong an toan", "khac phuc", "kiem tra lai", "the do", "bao cao cho giam sat", "dinh chi", "tam dung");
  if (/ptw|giay phep/.test(foldedQ)) phrases.push("giay phep lam viec", "ptw", "cap phep", "hieu luc");
  if (/loto|khoa cach ly|dien/.test(foldedQ)) phrases.push("loto", "khoa cach ly", "gan the", "nguon nang luong");
  if (/khong gian han che|confined/.test(foldedQ)) phrases.push("khong gian han che", "do khi", "canh gioi", "cuu ho");
  if (/nang ha|can cau|cau/.test(foldedQ)) phrases.push("nang ha", "ke hoach nang", "tai trong", "nguoi ra tin hieu");
  if (/lel|chay no|khong gian han che/.test(foldedQ)) phrases.push("lel", "gioi han chay no", "thu khi");
  const ranked = [];
  for (let i = 0; i < N; i++) {
    if (scores[i] <= 0) continue;
    let s = scores[i];
    const head = fold(CH[i].t + " " + CH[i].s).replace(/\s+/g, " ");
    for (const p of phrases) {
      if (head.includes(p)) s += 3.5;
      let cnt = 0, pos = foldedText[i].indexOf(p);
      while (pos !== -1 && cnt < 3) { cnt++; pos = foldedText[i].indexOf(p, pos + p.length); }
      s += cnt * 3.2;
    }
    if (CH[i].k === "legal") s *= 1.05;
    // Câu dừng việc: đoạn chứa đúng cụm "dừng việc" là bằng chứng lõi
    // (Quy tắc Vàng, quyền nhà thầu phụ, quyền chủ đầu tư) — thưởng mạnh
    // để không bị đoạn pháp lý/JSA chung chung đẩy ra khỏi ngữ cảnh.
    if (/dung|ngung|stop work/.test(foldedQ)) {
      if (foldedText[i].includes("dung viec")) s += 14;
      if (head.includes("quy tac vang")) s += 8;
      if (foldedText[i].includes("ngung su dung")) s += 5;
    }
    ranked.push([s, i]);
  }
  ranked.sort((a, b2) => b2[0] - a[0]);
  const out = [];
  const perDoc = new Map();
  let legalCount = 0;
  const legalQuestion = /luat|nghi dinh|phap ly|dieu \d|qcvn/.test(foldedQ);
  let chars = 0;
  for (const [s, i] of ranked) {
    if (out.length >= o.maxChunks || chars >= o.maxChars) break;
    const c = CH[i];
    const key = c.d || c.c;
    if ((perDoc.get(key) || 0) >= o.perDoc) continue;
    if (c.k === "legal" && !legalQuestion && legalCount >= 4) continue;
    if (chars + c.x.length > o.maxChars && out.length >= 6) continue;
    perDoc.set(key, (perDoc.get(key) || 0) + 1);
    if (c.k === "legal") legalCount += 1;
    chars += c.x.length;
    out.push({ chunk: c, score: Math.round(s * 100) / 100 });
  }
  return out;
}

module.exports = { retrieve, fold, tokens, chunkCount: N };
