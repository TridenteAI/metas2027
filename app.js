import { ANO, CORES, FIM, PASSOS, TOQUES, ULTIMO_DUELO, comentario, convite, email, limite, limpar, linkApp, linkGmail, metas, novo, recuperar, tipoDoAno } from './metas.js';
import { svg } from './icones.js';
import { praia } from './praia.js';
import { logoPronto, poster } from './poster.js';

const $ = (id) => document.getElementById(id);
for (const el of document.querySelectorAll('[data-ic]')) el.innerHTML = svg(el.dataset.ic);
const CHAVE = 'tridente-metas-2027';
const parado = matchMedia('(prefers-reduced-motion: reduce)');
const url = location.origin + location.pathname.replace(/index\.html$/, '');

let guardado = null;
try { guardado = localStorage.getItem(CHAVE); } catch { /* aba privada: segue sem memória */ }
let estado = recuperar(guardado);
// Quem chega vê uma cor sorteada; assim os pôsteres não saem todos iguais.
if (!estado.cor) estado.cor = Object.keys(CORES)[Math.floor(Math.random() * 6)];
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem espaço ou bloqueado */ }
}

const cor = () => CORES[estado.cor];
function vestir() {
  for (const n of ['alto', 'meio', 'noite']) document.documentElement.style.setProperty(`--${n}`, cor()[n]);
  document.querySelector('meta[name=theme-color]').content = cor().noite;
  $('quer').textContent = `${cor().nome}, para um ano de ${cor().quer}.`;
}

/* praia ao vivo */
const mar = $('mar'), pintarPraia = praia(mar);
let prometendo = false, sozinha = false; // sozinha: no fim, só a praia e o sol
// Cada resposta sobe um pouco o sol. Na nota, a luz é a que a pessoa dá para o ano.
const alvo = () => (prometendo || sozinha ? 1
  : TOQUES[estado.onde - 1]?.tipo === 'nota' ? 0.14 + 0.07 * $('regua').value
  : 0.26 + 0.6 * (estado.onde / TOQUES.length));
let luz = alvo(), mare = -1e9, antes = 0;
function medir() {
  const { innerWidth: w, innerHeight: h } = window;
  const k = Math.min(devicePixelRatio || 1, Math.sqrt(1.1e6 / (w * h))); // teto de pixels: poupa bateria no celular
  mar.width = Math.round(w * k); mar.height = Math.round(h * k);
  pintar(performance.now(), true);
}
function pintar(agora, ja = false) {
  if (!pintarPraia || estado.onde === FIM) return;
  luz = ja && parado.matches ? alvo() : luz + (alvo() - luz) * (1 - Math.exp(-Math.min(agora - antes, 100) / 900));
  antes = agora;
  const t = (agora - mare) / 4200; // a onda sobe rápido na areia e volta devagar
  const onda = t < 0 || t > 1 ? 0 : t < 0.35 ? Math.sin((t / 0.35) * Math.PI / 2) : Math.cos(((t - 0.35) / 0.65) * Math.PI / 2) ** 2;
  const deitado = innerWidth > innerHeight;
  pintarPraia({ tempo: parado.matches ? 24 : 24 + agora / 1000, luz, onda, linha: deitado ? 0.36 : 0.33, solX: deitado ? 0.4 : 0.13, fundura: 1.7, cor: cor() });
}
(function quadro(agora = performance.now()) {
  if (!parado.matches && agora - antes > 30) pintar(agora);
  requestAnimationFrame(quadro);
})();

/* telas */
const toque = () => TOQUES[estado.onde - 1];
function mostrar(focar = true) {
  const { onde } = estado, t = toque();
  $('inicio').hidden = onde !== 0;
  $('onda').hidden = !t;
  $('fim').hidden = onde !== FIM;
  document.querySelector('main').className = onde === FIM ? 'fim' : '';
  if (t) montarToque(t, onde - 1); else $('eco').classList.remove('vai');
  if (onde === FIM) montarFim(); else if (parado.matches) pintar(performance.now(), true);
  if (focar) {
    scrollTo(0, 0);
    // No celular o teclado cobriria as ideias prontas, então o foco vai para a pergunta.
    const campo = t?.tipo === 'texto' && matchMedia('(pointer: fine)').matches;
    (campo ? $('meta') : document.querySelector('section:not([hidden]) :is(h1, h2)')).focus({ preventScroll: true });
  }
}

$('passos').innerHTML = PASSOS.map(() => '<i><b></b></i>').join('');

function botao(texto, aoTocar) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = texto; b.onclick = aoTocar;
  return b;
}
function medirNota() {
  $('numero').textContent = $('regua').value;
  $('comentario').textContent = comentario(+$('regua').value);
  $('regua').setAttribute('aria-valuetext', `${$('regua').value}. ${$('comentario').textContent}`);
  $('regua').style.setProperty('--parte', $('regua').value / 10);
  if (parado.matches) pintar(performance.now(), true);
}
function montarToque(t, i) {
  const r = estado.respostas[i];
  const [nome, icone] = PASSOS[t.passo];
  $('passo').children[0].innerHTML = svg(icone);
  $('passo').children[1].textContent = nome;
  $('conta').textContent = `, pergunta ${i + 1} de ${TOQUES.length}`;
  [...$('passos').children].forEach((barra, p) => {
    const deste = TOQUES.flatMap((x, n) => (x.passo === p ? [n] : []));
    barra.style.setProperty('--parte', deste.filter((n) => n <= i).length / deste.length);
  });
  $('tipo').hidden = true;
  $('form-meta').hidden = $('passo').hidden = $('passar').hidden = false;
  $('pergunta').textContent = t.pergunta;
  $('nota').hidden = t.tipo !== 'nota';
  $('duelo').hidden = t.tipo !== 'duelo';
  $('texto').hidden = t.tipo !== 'texto';
  $('promessa').hidden = t.tipo !== 'promessa';
  $('dica').textContent = '';
  $('aviso').textContent = '';
  if (t.tipo === 'nota') { $('regua').value = r ?? 5; medirNota(); }
  if (t.tipo === 'duelo') {
    $('duelo').replaceChildren(...t.opcoes.map((o, n) => {
      const b = botao('', () => responder(n, o));
      b.innerHTML = svg(t.icones[n]);
      b.append(o);
      if (r !== null) b.setAttribute('aria-pressed', r === n);
      return b;
    }));
  }
  if (t.tipo === 'texto') {
    $('meta').maxLength = limite(i);
    $('meta').placeholder = t.palavra ? 'Uma palavra' : 'Escreva a sua';
    $('meta').value = r;
    $('ideias').replaceChildren(...t.ideias.map((x) => botao(x, () => responder(x, x))));
  }
  $('form-meta').classList.remove('troca', 'indo');
  void $('form-meta').offsetWidth; // reinicia a entrada da pergunta
  $('form-meta').classList.add('troca');
}

let ocupado = false;
function ir(onde) {
  estado.onde = editando ? FIM : onde; // quem veio corrigir uma resposta volta direto ao pôster
  // O sol só nasce com pelo menos uma meta escrita.
  const falta = estado.onde >= FIM - 1 && !metas(estado).length;
  if (falta) estado.onde = TOQUES.findIndex((t) => t.rotulo === 'Fazer mais') + 1;
  editando = false;
  guardar(); mostrar();
  if (falta) $('aviso').textContent = 'Falta uma meta para o sol nascer. Pode ser pequena.';
}
function revelar(tipo) {
  $('form-meta').hidden = $('passo').hidden = $('passar').hidden = true;
  $('tipo').firstElementChild.innerHTML = svg(tipo.icone);
  $('tipo').hidden = false;
  $('tipo').querySelector('h2').textContent = tipo.nome;
  $('tipo-frase').textContent = tipo.frase;
  $('tipo').querySelector('h2').focus({ preventScroll: true });
}
// dito é o que segue para o horizonte; sem ele, a pessoa deixou passar
function responder(valor, dito) {
  if (ocupado) return;
  const i = estado.onde - 1, ultima = toque().tipo === 'promessa';
  estado.respostas[i] = valor;
  if (!valor) estado.secretas[i] = false;
  guardar();
  const tipo = i === ULTIMO_DUELO && dito && !editando && tipoDoAno(estado.respostas);
  const seguir = () => {
    ocupado = sozinha = false;
    document.querySelector('main').classList.remove('solto');
    if (tipo) revelar(tipo); else ir(i + 2);
  };
  if (parado.matches || (!dito && !ultima)) return seguir();
  ocupado = true; mare = performance.now();
  document.activeElement?.blur();
  $('form-meta').classList.add('indo');
  $('eco').textContent = dito;
  $('eco').classList.remove('vai');
  void $('eco').offsetWidth; // reinicia a animação
  if (dito) $('eco').classList.add('vai');
  if (ultima) { sozinha = true; document.querySelector('main').classList.add('solto'); }
  setTimeout(seguir, ultima ? 2600 : 1100);
}

$('cores').append(...Object.entries(CORES).map(([id, c]) => {
  const l = document.createElement('label');
  l.innerHTML = `<input type="radio" name="cor" value="${id}"><i style="background:linear-gradient(${c.alto},${c.meio} 45%,${c.baixo} 85%)"></i><span class="so-leitor">${c.nome}</span>`;
  l.firstChild.checked = id === estado.cor;
  l.firstChild.onchange = () => { estado.cor = id; vestir(); guardar(); pintar(performance.now(), true); };
  return l;
}));
$('form-cor').onsubmit = (ev) => { ev.preventDefault(); ir(1); };
$('form-meta').onsubmit = (ev) => {
  ev.preventDefault();
  const t = toque();
  if (t.tipo === 'nota') return responder(+$('regua').value, $('regua').value);
  if (t.tipo !== 'texto') return;
  const texto = limpar($('meta').value, limite(estado.onde - 1));
  if (texto) return responder(texto, texto);
  $('aviso').textContent = 'Escreva a sua, toque numa ideia ou pule.';
  $('meta').focus();
};
$('regua').oninput = medirNota;
$('passar').onclick = () => responder(toque().tipo === 'texto' ? '' : null, '');
$('seguir').onclick = () => ir(estado.onde + 1);
$('voltar').onclick = () => {
  if (ocupado) return;
  if (!$('tipo').hidden) return mostrar(); // da revelação, volta ao duelo
  ir(estado.onde - 1);
};

/* promessa: segurar 1,6 s. Leitor de tela e movimento reduzido prometem com um toque. */
let relogio, segurou = false;
function segurar() {
  if (prometendo || ocupado) return;
  segurou = prometendo = true;
  $('prometer').classList.add('segurando');
  relogio = setTimeout(prometer, 1600);
}
function soltar() {
  if (!prometendo) return;
  clearTimeout(relogio);
  prometendo = false;
  $('prometer').classList.remove('segurando');
  $('dica').textContent = 'Quase. Segure até o anel fechar.';
}
function prometer() {
  soltar();
  $('dica').textContent = '';
  navigator.vibrate?.(40);
  responder(true, 'Prometido');
}
$('prometer').onpointerdown = (ev) => { if (ev.button === 0 && !parado.matches) segurar(); };
for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup']) $('prometer').addEventListener(e, soltar);
$('prometer').onkeydown = (ev) => {
  if ((ev.key === ' ' || ev.key === 'Enter') && !parado.matches) { ev.preventDefault(); if (!ev.repeat) segurar(); }
};
$('prometer').onclick = () => { if (!segurou) prometer(); segurou = false; };
$('prometer').oncontextmenu = (ev) => ev.preventDefault();

/* fim */
const formato = () => document.querySelector('[name=formato]:checked').value;
const folha = document.createElement('canvas').getContext('2d');
function desenhar() {
  poster(folha, formato(), estado, cor());
  // Imagem de verdade, e não canvas: dentro do Instagram dá para salvar segurando o dedo.
  $('poster').src = folha.canvas.toDataURL('image/jpeg', 0.93);
  const tipo = tipoDoAno(estado.respostas);
  $('poster').alt = [`Pôster das suas metas para ${ANO}`, tipo?.nome, ...metas(estado).map((m) => `${m.rotulo}: ${m.texto || 'é segredo'}`)].filter(Boolean).join('. ');
}

function linha(b, icone, texto, acao) {
  const span = document.createElement('span');
  span.textContent = texto;
  b.innerHTML = svg(icone) + svg(acao);
  b.firstChild.after(span);
  return b;
}
let editando = false; // no fim, o toque na resposta abre a onda dela em vez de virar segredo
function montarFim() {
  $('nome').value = estado.nome;
  $('modo').textContent = editando ? 'Toque para mudar' : 'Toque para virar segredo na imagem';
  $('mudar').textContent = editando ? 'Deixar como está' : 'Mudar uma resposta';
  $('segredos').replaceChildren(...(editando
    ? TOQUES.flatMap((t, i) => {
      if (t.tipo === 'promessa') return [];
      const r = estado.respostas[i], cheia = r !== null && r !== '';
      const dita = t.tipo === 'nota' ? `Nota ${r}` : t.tipo === 'duelo' ? t.opcoes[r] : r;
      const b = botao('', () => { estado.onde = i + 1; mostrar(); });
      return [linha(b, cheia ? t.icones?.[r] || t.icone || 'sol' : t.icone || 'sol', cheia ? dita : `${t.rotulo || t.pergunta} (em branco)`, 'lapis')];
    })
    : metas(estado).map(({ i, icone }) => {
      const b = botao('', () => {
        estado.secretas[i] = !estado.secretas[i];
        vestirLinha();
        guardar(); desenhar();
      });
      const vestirLinha = () => {
        linha(b, icone, estado.respostas[i], estado.secretas[i] ? 'oculto' : 'olho');
        b.setAttribute('aria-pressed', estado.secretas[i]);
      };
      vestirLinha();
      return b;
    })));
  desenhar();
}

$('nome').oninput = () => { estado.nome = limpar($('nome').value, 16); guardar(); desenhar(); };
document.querySelectorAll('[name=formato]').forEach((r) => { r.onchange = desenhar; });

// Sem espera de propósito: o iPhone só abre o compartilhar logo depois do toque.
function arquivo() {
  const bytes = Uint8Array.from(atob($('poster').src.split(',')[1]), (c) => c.charCodeAt(0));
  return new File([bytes], `metas-${ANO}-${formato()}.jpg`, { type: 'image/jpeg' });
}
function baixar() {
  try {
    const f = arquivo(), a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    $('aviso-poster').textContent = 'Não baixou? Segure o dedo no pôster e salve a imagem.';
  } catch {
    $('aviso-poster').textContent = 'A imagem não saiu. Tente de novo ou tire um print do pôster.';
  }
}
const chamada = () => {
  const tipo = tipoDoAno(estado.respostas);
  return `${convite(new Date()).join(' ')}\n\n${tipo ? `Meu ${ANO} é do tipo ${tipo.nome}. E o seu?` : `Minhas metas para ${ANO}. Faça as suas:`} ${url}`;
};
$('baixar').onclick = baixar;
$('compartilhar').onclick = async () => {
  try {
    await navigator.share({ files: [arquivo()], text: chamada() });
  } catch (erro) {
    if (erro.name !== 'AbortError') baixar(); // AbortError é a pessoa desistindo
  }
};
// Sem envio de arquivo no navegador (comum no computador), baixar vira a ação principal.
if (!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })) {
  $('compartilhar').hidden = true;
  $('baixar').className = 'forte';
}

$('link').onclick = async () => {
  try {
    await navigator.clipboard.writeText(url);
    $('aviso-poster').textContent = 'Link copiado. Cole no adesivo de link do story.';
  } catch { $('aviso-poster').textContent = url; } // sem permissão, o endereço fica à mostra para copiar à mão
};

const mensagem = () => email(estado, new Date().toLocaleDateString('pt-BR'), url);
$('form-email').onsubmit = (ev) => {
  ev.preventDefault();
  const para = $('email').value.trim(), m = mensagem();
  $('gmail').href = linkGmail(para, m);
  $('aviso-email').hidden = false;
  location.href = linkApp(para, m);
};
$('copiar').onclick = async () => {
  const { assunto, corpo } = mensagem();
  try {
    await navigator.clipboard.writeText(`${assunto}\n\n${corpo}`);
    $('copiar').textContent = 'texto copiado';
  } catch { $('copiar').textContent = 'o navegador não deixou copiar'; }
};
$('gmail').onclick = () => { $('gmail').href = linkGmail($('email').value.trim(), mensagem()); };
$('mudar').onclick = () => { editando = !editando; montarFim(); };
// Pede o segundo toque no próprio botão: o confirm() do navegador pode vir bloqueado dentro de outros apps.
let certeza;
function rotular(texto) { clearTimeout(certeza); certeza = 0; $('recomecar').lastElementChild.textContent = texto; }
$('recomecar').onclick = () => {
  if (!certeza) {
    rotular('Apagar e recomeçar?');
    certeza = setTimeout(() => rotular('Fazer de novo'), 4000);
    return;
  }
  rotular('Fazer de novo');
  estado = { ...novo(), cor: estado.cor }; editando = false;
  $('email').value = ''; $('aviso-email').hidden = true; $('aviso-poster').textContent = '';
  guardar(); mostrar();
};

vestir();
medir();
mostrar(false);
addEventListener('resize', medir);
// O canvas não espera a letra chegar: redesenha quando ela estiver pronta.
Promise.all(['400 20px Bellefair', '600 20px "TRI Sans"'].map((l) => document.fonts.load(l, 'ção')).concat(logoPronto))
  .then(() => estado.onde === FIM && desenhar());
