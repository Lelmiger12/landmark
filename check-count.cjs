// Run from the repository root with Node. No browser or dependencies required.
"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");
const html = fs.readFileSync("index.html", "utf8");
const catalog = [...html.matchAll(/<button\b[^>]*class="[^"]*\bspecimen\b[^"]*"[^>]*id="(play3\w+)"/g)]
  .map(m => ({id:m[1]}));
const offline = {}, totals = {}, quizzes = [], requests = new Set();
const $ = id => { assert.equal(id, "totals"); return totals; };
async function fetch(url) {
  assert.match(url, /^\.\/quizzes\/\w+\.json$/);
  assert(!requests.has(url), "Repeated request " + url);
  requests.add(url);
  const path = url.slice(2);
  offline[path] = fs.readFileSync(path, "utf8");
  return {ok:true, text:() => offline[path]};
}
const block = (a,b) => html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const {countBuiltins, renderTotals, setCount} = eval(
  block("const shared =", "async function buildQuiz") +
  block("let builtinTargets", "function render()") +
  ";({countBuiltins,renderTotals,setCount:n=>builtinTargets=n})"
);
(async () => {
  assert(catalog.length > 0);
  renderTotals();
  assert.equal(totals.textContent, catalog.length + " quizzes");
  const total = await countBuiltins();
  assert(total > 0);
  assert.equal(await countBuiltins(), total);
  console.log(catalog.length, "cards,", total, "targets,", requests.size, "unique data files");
  offline["quizzes/testcard.json"] = JSON.stringify({labels:["A","B"]});
  catalog.push({id:"play3Testcard"});
  assert.equal(await countBuiltins(),total+2);
  offline["quizzes/testcard.json"] = JSON.stringify({labels:["A","B","C"]});
  setCount(await countBuiltins());
  quizzes.push({views:["Bone"," bone "].map(name=>({pts:[{name}]}))});
  renderTotals();
  assert.equal(totals.textContent, (catalog.length+1)+" quizzes　·　"+(total+4)+" targets");
  quizzes.pop();
  renderTotals();
  assert.equal(totals.textContent, catalog.length+" quizzes　·　"+(total+3)+" targets");
  offline["quizzes/testcard.json"] = "{";
  await assert.rejects(countBuiltins(),SyntaxError);
})().catch(error=>{console.error(error);process.exitCode=1});
