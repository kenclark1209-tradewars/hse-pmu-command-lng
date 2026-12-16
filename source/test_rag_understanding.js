// Test lop hieu cau hoi: y dinh, tach y con, mo ho, truy hoi nhieu vong.
const assert = require("assert");
const { analyzeQuestion, retrieveMulti } = require("../api/rag.js");

let a = analyzeQuestion("so sanh rao mem va rao cung, khi nao dung cai nao, ai duyet thao", false);
assert.strictEqual(a.intent, "so_sanh");
assert.ok(a.subQuestions.length >= 2, "multi-intent split");
assert.strictEqual(a.needsClarification, false);

a = analyzeQuestion("cai nay xu ly sao", false);
assert.strictEqual(a.needsClarification, true, "vague no-history asks clarification");
a = analyzeQuestion("cai nay xu ly sao", true);
assert.strictEqual(a.needsClarification, false, "vague with history uses context");

a = analyzeQuestion("cau keo gan duong dien 22kv gio manh thi dung khi nao", false);
assert.ok(a.numbers.join(" ").includes("22"), "numbers extracted");
assert.ok(a.conditions.length >= 1, "conditions extracted");

function topDocs(q) {
  const { hits } = retrieveMulti(q, { maxChunks: 24, maxChars: 46000, perDoc: 6 }, false);
  return [...new Set(hits.map((h) => h.chunk.c))];
}
assert.ok(topDocs("so sanh rao mem va rao cung, khi nao dung cai nao, ai duyet thao").includes("LNG-0405"), "barrier core doc");
assert.ok(topDocs("nguoi trong ham bi ngat, vao cuu ngay duoc ko").includes("LNG-0520"), "confined space colloquial");
assert.ok(topDocs("gian gjao kiem tra bao lau mot lan").includes("LNG-0400"), "typo fuzzy scaffold");
assert.ok(topDocs("hoa chat do ra song thi bao ai truoc, co phai dung thi cong ko, mau bao cao nao").includes("LNG-0160"), "spill multi-intent");
assert.ok(topDocs("quy trình biển báo rào chắn hoạt động sao").includes("LNG-0405"), "barrier standard question");

console.log("PASS rag understanding: intent, sub-questions, clarification, multi-retrieval, typo");
