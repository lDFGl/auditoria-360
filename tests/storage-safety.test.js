const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("www/js/storage.js","utf8");
function evaluate(expression){return vm.runInNewContext(source+"\n"+expression,{Date,Math,Uint8Array,window:{},navigator:{},console});}
test("data local permanece no dia de Brasília entre 21h e 23h59",()=>{
 const previous=process.env.TZ;
 process.env.TZ="America/Sao_Paulo";
 try{
  assert.equal(evaluate('localDateISO(new Date("2026-12-16T00:05:00.000Z"))'),"2026-12-15");
  assert.equal(evaluate('localDateISO(new Date("2026-12-16T02:59:00.000Z"))'),"2026-12-15");
  assert.equal(evaluate('localDateISO(new Date("2026-12-16T03:00:00.000Z"))'),"2026-12-16");
 }finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
});
test("erro de quota é identificado e gera mensagem específica",()=>{
 const result=evaluate('recordStorageError(Object.assign(new Error("quota"),{name:"QuotaExceededError"}),"O salvamento do rascunho");storageErrorMessage()');
 assert.match(result,/armazenamento local do navegador está cheio/i);
 assert.match(result,/rascunho não foi concluído/i);
});
test("falhas de armazenamento não relacionadas à quota mantêm diagnóstico",()=>{
 const result=evaluate('recordStorageError(new Error("acesso negado"),"O salvamento do histórico");storageErrorMessage()');
 assert.match(result,/acesso negado/);
});
