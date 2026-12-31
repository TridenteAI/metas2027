import { ICONES } from './icones.js';
import { ANO, convite, metas, palavra, tipoDoAno } from './metas.js';
import { praia } from './praia.js';

const LETRA = 'Bellefair', TEXTO = '"TRI Sans"';
const FORMATOS = {
  // No story, o topo e o pé ficam livres para os botões do Instagram.
  story: { h: 1920, titulo: 300, tit: 58, heroi: 226, base: 508, tipo: 596, lista: 730, passo: 104, meta: 56, rotulo: 27, pe: 1626, fim: 50, logo: 250 },
  feed:  { h: 1350, titulo: 112, tit: 46, heroi: 160, base: 262, tipo: 330, lista: 440, passo: 84, meta: 46, rotulo: 24, pe: 1240, fim: 42, logo: 216 },
};
const W = 1080, X = 84;
const tela = document.createElement('canvas');
const logo = new Image();
logo.src = 'tridente-branco.svg';
export const logoPronto = logo.decode().catch(() => {}); // sem o logo, o pôster sai do mesmo jeito
let pintar;

function caber(ctx, texto, tam, larg, familia = LETRA, peso = 400) {
  ctx.font = `${peso} ${tam}px ${familia}`;
  const w = ctx.measureText(texto).width;
  if (w > larg) ctx.font = `${peso} ${Math.floor((tam * larg) / w)}px ${familia}`;
}

function icone(ctx, nome, x, y, tam) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(tam / 24, tam / 24);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(ICONES[nome]));
  ctx.restore();
}

export function poster(ctx, formato, estado, cor, hoje = new Date()) {
  const f = FORMATOS[formato], linha = 0.2, chao = 1 - linha;
  ctx.canvas.width = W; ctx.canvas.height = f.h;
  if (tela.height !== f.h || tela.width !== W) { tela.width = W; tela.height = f.h; }
  pintar ??= praia(tela);
  if (pintar) {
    pintar({ tempo: 24, luz: 0.9, linha, solX: 0.15, fundura: 3, cor });
    ctx.drawImage(tela, 0, 0);
  } else { // aparelho sem WebGL: fica o céu
    const g = ctx.createLinearGradient(0, 0, 0, f.h);
    g.addColorStop(0, cor.alto); g.addColorStop(0.55, cor.meio); g.addColorStop(1, cor.baixo);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, f.h);
  }
  // véu da cor da noite atrás dos textos; o horizonte e o sol ficam limpos
  const veu = (x1, y1, paradas) => {
    const g = ctx.createLinearGradient(0, 0, x1, y1);
    for (const [p, a] of paradas) g.addColorStop(p, cor.noite + Math.round(a * 255).toString(16).padStart(2, '0'));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, f.h);
  };
  veu(0, f.h, [[0, 0.3], [chao - 0.132, 0.42], [chao - 0.078, 0], [chao + 0.012, 0], [(f.pe - 48) / f.h, 0.62], [1, 0.78]]);
  veu(W, 0, [[0, 0.34], [0.5, 0.22], [0.8, 0]]);

  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'alphabetic';
  const larg = W - X * 2, tipo = tipoDoAno(estado.respostas), heroi = palavra(estado) || tipo?.nome || `${ANO}`;
  const titulo = palavra(estado) ? `${ANO} em uma palavra` : `Metas ${ANO}`;
  caber(ctx, estado.nome ? `${titulo}, por ${estado.nome}` : titulo, f.tit, larg);
  ctx.fillText(estado.nome ? `${titulo}, por ${estado.nome}` : titulo, X, f.titulo);
  caber(ctx, heroi, f.heroi, larg);
  ctx.fillText(heroi, X - f.heroi * 0.03, f.base);
  if (tipo) {
    const frase = palavra(estado) ? `${tipo.nome}. ${tipo.frase}` : tipo.frase;
    caber(ctx, frase, f.rotulo * 1.18, larg, TEXTO, 500);
    ctx.fillText(frase, X, f.tipo);
  }

  const recuo = f.passo * 0.8; // coluna dos ícones
  metas(estado).forEach(({ rotulo, texto, icone: nome }, i) => {
    const y = f.lista + i * f.passo;
    icone(ctx, texto ? nome : 'oculto', X, y - f.rotulo * 0.42, f.passo * 0.54);
    ctx.font = `500 ${f.rotulo}px ${TEXTO}`;
    ctx.fillText(rotulo, X + recuo, y);
    caber(ctx, texto || 'é segredo', f.meta, larg - recuo);
    ctx.fillText(texto || 'é segredo', X + recuo, y + f.meta * 0.91);
  });

  ctx.font = `400 ${f.fim}px ${LETRA}`;
  convite(hoje).forEach((l, i) => ctx.fillText(l, X, f.pe + i * f.fim * 1.12));
  if (logo.naturalWidth) {
    const alt = f.logo * (467.11 / 1987.78);
    ctx.drawImage(logo, W - X - f.logo, f.pe + f.fim * 0.36 - alt / 2, f.logo, alt);
  }
}
