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
  rao: ["rao chan", "barricade", "bang canh bao", "bien bao"],
  chan: ["rao chan", "barricade"],
  bien: ["bien bao", "signage", "bien canh bao"],
  bang: ["bang rao chan", "bang canh bao", "barrier tape", "chung chi", "giay phep van hanh"],
  sat: ["sat lo", "dao dat", "ho dao", "chong do", "vach dao"],
  lo: ["sat lo", "lo ho", "tam che"],
  ho: ["ho dao", "dao dat", "ho mo"],
  sau: ["dao sau", "ho dao", "do sau"],
  tran: ["tran do", "su co tran", "ngan chan"],
  do: ["tran do", "do tran"],
  nong: ["cang thang nhiet", "say nang", "so nhiet", "nhiet do"],
  nang2: ["say nang"],
  say: ["say nang", "cang thang nhiet", "so nhiet"],
  han2: ["han cat"],
  xang: ["chat de chay", "nhien lieu", "vung nguy hiem chay"],
  dau: ["chat de chay", "nhien lieu"],
  dem: ["ban dem", "chieu sang", "den chieu"],
  toi: ["ban dem", "chieu sang"],
  moi: ["dao tao dinh huong", "induction", "hoi nhap"],
  vao: ["ra vao cong truong", "the id", "induction"],
  mua: ["thoi tiet xau", "mua lon", "gio manh"],
  gio: ["gio manh", "thoi tiet xau", "toc do gio"],
  mua2: ["thoi tiet"],
  cam: ["cam vao", "khong duoc vao", "vung cam"],
  chet: ["tu vong", "tai nan nghiem trong"],
  thuong: ["so cuu", "cap cuu", "chan thuong"],
  benh: ["suc khoe nghe nghiep", "kham suc khoe"],
  on: ["tieng on", "do on", "bao ve thinh giac"],
  bui: ["bui", "ho hap", "silica"],
  rung: ["rung dong", "do rung"],
  xe: ["thiet bi di dong", "xe tai", "giao thong"],
  chay2: ["phong chay"],
  // Ngon ngu doi thuong / viet tat / cach goi khac thuat ngu tai lieu
  mem: ["rao chan canh bao", "bang canh bao", "rao chan mem"],
  cung: ["rao chan bao ve", "lan can", "rao chan cung"],
  ham: ["khong gian han che", "ham kin", "be kin"],
  ngat: ["bat tinh", "cuu ho", "cuu nan", "so cuu"],
  cn: ["cong nhan", "nguoi lao dong"],
  ko: ["khong"], k: ["khong"], dc: ["duoc"], vs: ["voi"],
  kv: ["khu vuc"], tb: ["thiet bi"], qd: ["quy dinh"],
  keo: ["nang ha", "buoc cap", "can cau"],
  nut: ["bao ve thinh giac", "nut tai", "chup tai"],
  song: ["nguon nuoc", "moi truong nuoc", "tran do"],
  phuy: ["thung hoa chat", "tran do"],
  thang: ["thang di dong", "thang leo"],
  coppha: ["van khuon", "coffa"],
  be: ["be tong"], tong: ["be tong"],
  mayphat: ["may phat dien", "nguon dien tam"],
  phat: ["may phat dien"],
  kho: ["kho chua", "luu tru hoa chat"],
  tai2: ["qua tai", "tai trong"],
  qua: ["qua tai", "vuot tai trong"],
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
  const foldedQ = fold(question);
  // Khu mo ho theo ngu canh: "say nang" khong phai "nang ha", "dao ho" khong
  // phai "dao tao", "han cat" khong phai "khong gian han che".
  const suppress = new Set();
  if (/say nang|nong|nhiet/.test(foldedQ)) suppress.add("nang");
  if (/dao/.test(foldedQ) && /ho|sau|sat|vach|dat/.test(foldedQ)) suppress.add("tao");
  if (/han cat|han gan|cat gan/.test(foldedQ)) { suppress.add("han"); suppress.add("che"); }
  if (/rao chan|bien bao/.test(foldedQ)) suppress.add("chan");
  for (const w of qToks) {
    add(w, 1);
    if (suppress.has(w)) continue;
    for (const syn of SYN[w] || []) for (const sw of tokens(syn)) add(sw, 0.55);
    // Sua loi go: token dai khong co trong tu dien chi muc -> tu gan nhat
    // (khoang cach sua 1) duoc them voi trong so thap, vd "gian gjao".
    if (w.length >= 5 && !df.has(w)) {
      for (const cand of fuzzyCandidates(w)) add(cand, 0.7);
    }
  }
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
  if (/rao|bien bao|barricade/.test(foldedQ)) phrases.push("rao chan", "bien bao", "bang rao chan", "rao chan canh bao", "rao chan bao ve", "tam che lo ho", "thao do", "mau do", "mau vang");
  if (/dao|ho sau|sat lo|vach/.test(foldedQ) && /ho|sau|sat|vach|dat/.test(foldedQ)) phrases.push("dao dat", "ho dao", "ho mo", "sat lo", "chong do", "giay phep dao", "thang thoat", "rao chan ho");
  if (/tran|do tran|hoa chat/.test(foldedQ)) phrases.push("tran do", "ngan chan", "lam sach", "bao cao su co", "chat thai nguy hai");
  if (/nong|say nang|nhiet/.test(foldedQ)) phrases.push("cang thang nhiet", "say nang", "so nhiet", "nghi ngoi", "nuoc uong");
  if (/han|cat/.test(foldedQ)) phrases.push("han va cat", "cong viec nong", "canh gioi lua", "chat de chay", "giay phep cong viec nong");
  if (/dem|toi|chieu sang/.test(foldedQ)) phrases.push("ban dem", "chieu sang", "den chieu", "loi di bo");
  if (/moi vao|cong nhan moi|nhan vien moi|induction|hoi nhap/.test(foldedQ)) phrases.push("dao tao dinh huong", "induction", "the id", "ra vao cong truong", "kham suc khoe");
  if (/the|mau|bien|tag|scafftag/.test(foldedQ)) phrases.push("mat xanh", "the xanh", "the do", "mau xanh", "mau do", "mau vang", "prohibition", "do not use", "safe for use", "cam su dung");
  if (/hoat dong|the nao|ra sao|quy trinh|lam gi|can gi/.test(foldedQ)) phrases.push("ky luat", "dinh chi", "thu hoi the", "canh cao", "ngoai le", "truong hop dac biet", "thao do", "thao bo", "cho phep tiep tuc", "kiem tra lai");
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
  // Tai lieu loi: tieu de tai lieu khop cum tu truy van (vd "rao chan" trong
  // "Quy trinh rao chan cong truong") -> nang diem toan tai lieu de ngu canh
  // lay du khung quy trinh (muc dich, trach nhiem, quy dinh, thao do) thay vi
  // loang sang nhieu tai lieu chi nhac chu de o mot muc nho.
  const docTitle = new Map();
  for (const c of CH) if (!docTitle.has(c.c)) docTitle.set(c.c, fold(c.t).replace(/\s+/g, " "));
  const coreDocs = new Set();
  const GENERIC = new Set(["cong truong","lam viec","cong nhan","quy trinh","an toan","ke hoach","quan ly","huong dan","cong viec","nha thau","suc khoe","moi truong","thi cong","du an","nguoi lao","lao dong","khu vuc","thiet bi","kiem tra","dao tao","ung pho","khan cap","ve sinh","bien bao"]);
  for (const [code, title] of docTitle) {
    let hit = 0;
    for (const p of phrases) if (p.includes(" ") && !GENERIC.has(p) && title.includes(p)) hit++;
    const GENERIC2 = new Set(["cong truong","lam viec","cong nhan","quy trinh","an toan","ke hoach","quan ly","huong dan","cong viec","nha thau","suc khoe","moi truong","thi cong","du an","nguoi lao","lao dong","khu vuc","thiet bi","kiem tra","dao tao","ung pho","khan cap"]);
    for (let i = 0; i + 1 < qToks.length; i++) { const bg = qToks[i] + " " + qToks[i + 1]; if (!GENERIC2.has(bg) && title.includes(bg)) hit++; }
    if (hit >= 1 && code.startsWith("LNG-")) coreDocs.add(code);
  }
  if (coreDocs.size) {
    for (const r of ranked) {
      const c = CH[r[1]];
      if (coreDocs.has(c.c)) {
        r[0] *= 1.9;
        const sec = fold(c.s);
        if (/muc dich|pham vi|trach nhiem|quy dinh|yeu cau|thao|kiem tra|bao cao|ngoai le|dinh nghia/.test(sec)) r[0] += 6;
      }
    }
  }
  ranked.sort((a, b2) => b2[0] - a[0]);
  const out = [];
  const perDoc = new Map();
  let legalCount = 0;
  const legalQuestion = /luat|nghi dinh|phap ly|dieu \d|qcvn/.test(foldedQ);
  let chars = 0;
  const topScore = ranked.length ? ranked[0][0] : 0;
  const chosen = new Set();
  for (const [s, i] of ranked) {
    if (out.length >= o.maxChunks || chars >= o.maxChars) break;
    // San lien quan: doan yeu hon nhieu so voi doan dau chi la nhieu, tru tai lieu loi
    if (out.length >= 10 && s < topScore * 0.22 && !coreDocs.has(CH[i].c)) continue;
    const c = CH[i];
    // Khu trung gan nhu nguyen van (cung noi dung lap o nhieu tai lieu/bieu mau):
    // doan trung chi ton token, khong them bang chung.
    let dup = false;
    for (const ci of chosen) {
      const a = chunkTf[i], b2 = chunkTf[ci];
      let inter = 0; const small = a.size < b2.size ? a : b2, big = small === a ? b2 : a;
      for (const w of small.keys()) if (big.has(w)) inter++;
      if (inter / Math.max(1, Math.min(a.size, b2.size)) > 0.88) { dup = true; break; }
    }
    if (dup) continue;
    const key = c.d || c.c;
    const cap = coreDocs.has(c.c) ? Math.max(o.perDoc, 12) : o.perDoc;
    if ((perDoc.get(key) || 0) >= cap) continue;
    const secKey = c.c + "|" + c.s;
    if ((perDoc.get(secKey) || 0) >= 3) continue;
    if (c.k === "legal" && !legalQuestion && legalCount >= 4) continue;
    if (chars + c.x.length > o.maxChars && out.length >= 6) continue;
    perDoc.set(key, (perDoc.get(key) || 0) + 1);
    perDoc.set(secKey, (perDoc.get(secKey) || 0) + 1);
    if (c.k === "legal") legalCount += 1;
    chars += c.x.length;
    chosen.add(i);
    out.push({ chunk: c, score: Math.round(s * 100) / 100 });
  }
  // Mo rong doan ke: doan dung ngay sau doan da chon cung tai lieu thuong la
  // buoc tiep theo cua quy trinh; bo sung neu con cho de khong dut mach buoc.
  if (out.length < o.maxChunks) {
    const seeds = out.slice(0, 8).map((h) => CH.indexOf(h.chunk));
    for (const si of seeds) {
      if (out.length >= o.maxChunks || chars >= o.maxChars) break;
      const ni = si + 1;
      if (ni >= N || chosen.has(ni)) continue;
      const nc = CH[ni];
      if (nc.c !== CH[si].c || nc.k !== CH[si].k) continue;
      const docCount = out.filter((h) => h.chunk.c === nc.c).length;
      if (docCount >= (coreDocs.has(nc.c) ? 14 : o.perDoc + 2)) continue;
      if (chars + nc.x.length > o.maxChars) continue;
      chosen.add(ni);
      chars += nc.x.length;
      out.push({ chunk: nc, score: 0 });
    }
  }
  // Bo lop con thieu (che tai / ngoai le / thao-ket thuc / mau the-bien) tu
  // chinh cac tai lieu da vao ngu canh: cau hoi quy trinh can du 8 lop, nhung
  // doan che tai/ngoai le thuong diem BM25 thap vi khong chua tu khoa cau hoi.
  // Chi thay doan yeu nhat khong phai tai lieu loi; khong tang tong so doan.
  const LAYERS = [
    /ky luat|dinh chi|thu hoi the|canh cao|che tai|xu ly vi pham/,
    /ngoai le|truong hop dac biet|mien tru|chi ap dung khi/,
    /thao do|thao bo|ket thuc|cho phep tiep tuc|lam lai|cap lai/,
    /mat xanh|the xanh|the do|mau xanh|mau do|mau vang|prohibition|do not use|safe for use/,
  ];
  const ctxDocs = new Set(out.map((h) => h.chunk.c));
  const ctxText = () => out.map((h) => foldedText[CH.indexOf(h.chunk)]).join(" ");
  for (const layerRe of LAYERS) {
    if (layerRe.test(ctxText())) continue;
    let bestI = -1, bestS = -1;
    for (let i = 0; i < N; i++) {
      if (chosen.has(i) || !ctxDocs.has(CH[i].c)) continue;
      if (!layerRe.test(foldedText[i])) continue;
      const sc = scores[i] + (coreDocs.has(CH[i].c) ? 5 : 0);
      if (sc > bestS) { bestS = sc; bestI = i; }
    }
    if (bestI < 0) continue;
    // Thay doan yeu nhat (diem thap, khong phai tai lieu loi, khong phai doan ke 0 diem cua tai lieu loi)
    let wi = -1, ws = Infinity;
    for (let j = 0; j < out.length; j++) {
      if (coreDocs.has(out[j].chunk.c)) continue;
      if (out[j].score < ws) { ws = out[j].score; wi = j; }
    }
    if (wi < 0) continue;
    chosen.delete(CH.indexOf(out[wi].chunk));
    chars += CH[bestI].x.length - out[wi].chunk.x.length;
    out[wi] = { chunk: CH[bestI], score: Math.round(bestS * 100) / 100 };
    chosen.add(bestI);
  }
  // Sap ngu canh: tai lieu loi truoc (theo thu tu muc), roi tai lieu lien quan
  const secNum = (sec) => { const m = String(sec).match(/^(\d+(?:\.\d+)*)/); return m ? m[1].split(".").map(Number) : [999]; };
  out.sort((a, b2) => {
    const ca = coreDocs.has(a.chunk.c) ? 0 : 1, cb = coreDocs.has(b2.chunk.c) ? 0 : 1;
    if (ca !== cb) return ca - cb;
    if (ca === 0 && a.chunk.c === b2.chunk.c) {
      const sa = secNum(a.chunk.s), sb = secNum(b2.chunk.s);
      for (let i = 0; i < Math.max(sa.length, sb.length); i++) { const d = (sa[i] || 0) - (sb[i] || 0); if (d) return d; }
      return 0;
    }
    return b2.score - a.score;
  });
  return out;
}

// --- Hieu cau hoi: phan loai y dinh, tach y con, dieu kien, mo ho ---
const vocabByLen = new Map();
for (const w of df.keys()) {
  if (w.length < 4) continue;
  if (!vocabByLen.has(w.length)) vocabByLen.set(w.length, []);
  vocabByLen.get(w.length).push(w);
}
function edit1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
function fuzzyCandidates(w) {
  const out = [];
  for (const len of [w.length - 1, w.length, w.length + 1]) {
    for (const cand of vocabByLen.get(len) || []) {
      if (cand[0] === w[0] && edit1(w, cand)) { out.push(cand); if (out.length >= 3) return out; }
    }
  }
  return out;
}

const GENERIC_Q = new Set(("quy dinh quy trinh the nao ra sao bao lau khi nao ai dau lam gi can gi xu ly the nao duoc khong co duoc khong cai nay cai do viec nay truong hop nay no").split(" "));
function analyzeQuestion(question, hasHistory) {
  const q = String(question || "").trim();
  const f = fold(q);
  const toks = tokens(q);
  const contentToks = toks.filter((w) => !GENERIC_Q.has(w));
  // Y dinh chinh
  let intent = "tra_quy_dinh";
  if (/so sanh|khac nhau|phan biet|cai nao tot|nen dung cai nao/.test(f)) intent = "so_sanh";
  else if (/tinh huong|gia su|dang |gap |phat hien|bi |sap |co duoc lam tiep|dung hay|tiep tuc/.test(f) && /sao|khong|the nao|xu ly/.test(f)) intent = "tinh_huong_quyet_dinh";
  else if (/bao nhieu|bao xa|bao lau|cach bao|may |nguong|gioi han|toi da|toi thieu/.test(f)) intent = "thong_so";
  else if (/hoat dong|van hanh|trinh tu|cac buoc|lam the nao|thuc hien sao/.test(f)) intent = "quy_trinh_van_hanh";
  else if (/\bai\b|trach nhiem|tham quyen|ky duyet|phe duyet/.test(f)) intent = "phan_vai_tham_quyen";
  // Tach y con: dau phay/cham hoi va lien tu noi y
  const parts = q.split(/[?;]|\s*,\s*(?=(?:ai|khi|can|co|phai|thi|mau|bao|the nao|ra sao)\b)|\s+(?:dong thoi|ngoai ra|ben canh do)\s+/i)
    .map((p) => p.trim()).filter((p) => tokens(p).length >= 2);
  const subQuestions = parts.length > 1 ? parts.slice(0, 4) : [q];
  // Dieu kien / ngu canh trong cau
  const conditions = [];
  const condRe = /(khi|neu|truoc khi|sau khi|trong luc|gan|canh|tren|duoi|trong|ngoai)\s+[^,;?]{3,40}/gi;
  let m; const fq = f;
  while ((m = condRe.exec(fq)) && conditions.length < 4) conditions.push(m[0].trim());
  const numbers = (q.match(/\d+(?:[.,]\d+)?\s*(?:m|cm|mm|kg|tan|db|kv|v|%|gio|ngay|phut|lel)?/gi) || []).slice(0, 6);
  // Mo ho thieu du kien: khong co chu the noi dung va khong co lich su
  const vague = !hasHistory && contentToks.length <= 1;
  return {
    intent, subQuestions, conditions, numbers, contentTokens: contentToks,
    needsClarification: vague,
    clarification: vague
      ? "Anh/chị cho em biết rõ hơn để trả lời đúng ý: câu hỏi này về công việc/thiết bị/khu vực nào (ví dụ giàn giáo, cẩu kéo, đào hố, không gian hạn chế), và tình huống cụ thể ra sao?"
      : "",
  };
}

// Truy hoi nhieu vong theo y con: moi y con duoc dam bao phan doan rieng,
// gop xen ke (round-robin) va khu trung, giu tran tong nhu truy hoi don.
function retrieveMulti(question, opts, hasHistory) {
  const o = Object.assign({ maxChunks: 24, maxChars: 46000, perDoc: 6 }, opts || {});
  const analysis = analyzeQuestion(question, hasHistory);
  if (analysis.subQuestions.length <= 1) {
    return { hits: retrieve(question, o), analysis };
  }
  const perSub = Math.max(8, Math.ceil(o.maxChunks / analysis.subQuestions.length) + 4);
  const lists = analysis.subQuestions.map((sq) =>
    retrieve(sq + " ; " + question, { maxChunks: perSub, maxChars: Math.ceil(o.maxChars / analysis.subQuestions.length) + 6000, perDoc: o.perDoc }));
  const out = [], seen = new Set();
  let chars = 0, added = true;
  for (let round = 0; added && out.length < o.maxChunks; round++) {
    added = false;
    for (const list of lists) {
      if (out.length >= o.maxChunks) break;
      const h = list[round];
      if (!h) continue;
      const key = h.chunk.c + "|" + h.chunk.s + "|" + h.chunk.x.slice(0, 60);
      if (seen.has(key)) continue;
      if (chars + h.chunk.x.length > o.maxChars && out.length >= 8) continue;
      seen.add(key); chars += h.chunk.x.length; out.push(h); added = true;
    }
  }
  return { hits: out, analysis };
}

module.exports = { retrieve, retrieveMulti, analyzeQuestion, fold, tokens, chunkCount: N };
