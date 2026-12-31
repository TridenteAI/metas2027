// node teste.mjs
import assert from 'node:assert/strict';
import { ICONES } from './icones.js';
import { CORES, FIM, PASSOS, TOQUES, comentario, convite, email, limite, limpar, linkApp, linkGmail, metas, novo, recuperar, tipoDoAno } from './metas.js';

assert.equal(TOQUES.length, 12);
TOQUES.forEach((t, i) => (t.ideias || []).forEach((x) => assert.equal(limpar(x, limite(i)), x, `ideia longa demais: ${x}`)));
for (let n = 0; n <= 10; n++) assert.ok(comentario(n));

// todo ícone citado existe
for (const n of [...PASSOS.map((p) => p[1]), ...TOQUES.flatMap((t) => [t.icone, ...(t.icones || [])]).filter(Boolean)]) assert.ok(ICONES[n], n);

// as oito combinações dos duelos dão um tipo; faltando uma, não dá
const com = (a, b, c) => { const r = novo().respostas; [r[2], r[3], r[4]] = [a, b, c]; return r; };
const tipos = new Set();
for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) tipos.add(tipoDoAno(com(a, b, c)).nome + tipoDoAno(com(a, b, c)).frase);
assert.equal(tipos.size, 8);
for (const a of [0, 1]) for (const b of [0, 1]) assert.ok(ICONES[tipoDoAno(com(a, b, 0)).icone]);
assert.equal(tipoDoAno(com(0, 1, null)), null);

const e = { ...novo(), cor: 'azul', onde: FIM, nome: 'Ana & Zé' };
e.respostas = [0, 'A pressa', 0, 1, 0, 'Dormir & sonhar?', 'Pedir demissão', '', '', '', 'Coragem', true];
e.secretas[6] = true;

// segredo: fora do pôster, inteiro no e-mail
assert.ok(!JSON.stringify(metas(e)).includes('demissão'));
const m = email(e, '31/12/2026', 'https://x.y/');
for (const x of ['Pedir demissão', 'Nota de 2026: 0', 'Minha palavra: Coragem', 'Onda grande', 'E prometi']) assert.ok(m.corpo.includes(x), x);
assert.ok(!m.corpo.includes('Aprender'), 'o que foi pulado não entra no e-mail');

// o endereço não consegue acrescentar destinatário, e o texto chega inteiro
const app = new URL(linkApp('a@b.com?bcc=outro@c.com', m));
assert.deepEqual([...app.searchParams.keys()], ['subject', 'body']);
assert.equal(app.searchParams.get('body'), m.corpo);
assert.equal(new URL(linkGmail('a+1@b.com', m)).searchParams.get('to'), 'a+1@b.com');

// memória do aparelho
assert.deepEqual(recuperar(JSON.stringify(e)), e);
for (const ruim of [null, '', '{', '{}', '[]', '{"onde":13,"respostas":[],"secretas":[]}']) assert.equal(recuperar(ruim).onde, 0);
assert.equal(recuperar(JSON.stringify({ ...e, respostas: e.respostas.with(0, 99).with(2, 'x') })).respostas[0], null);

// a pergunta do pôster muda na virada
assert.match(convite(new Date(2026, 11, 31, 23, 59)).join(' '), /^Antes que 2026 acabe/);
assert.match(convite(new Date(2027, 0, 1)).join(' '), /não me disse em 2026/);

// branco sobre o tom escuro de cada cor
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
for (const c of Object.values(CORES)) assert.ok(1.05 / (lum(c.noite) + 0.05) >= 7, c.nome);

console.log('tudo certo');
