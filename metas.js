// Textos e regras sem tela: é o que o teste.mjs confere.
export const ANO = 2027;
export const MAX = 36;

// alto, meio e baixo são o céu; brilho é o sol; noite é o tom escuro por trás dos textos.
export const CORES = {
  branco:   { nome: 'Branco',   quer: 'paz',          alto: '#40607F', meio: '#9DB6C8', baixo: '#F4E7D8', brilho: '#FFF1DC', noite: '#1B2B3B' },
  amarelo:  { nome: 'Amarelo',  quer: 'prosperidade', alto: '#1E4068', meio: '#B98F78', baixo: '#FFCB78', brilho: '#FFE2A0', noite: '#0F2138' },
  vermelho: { nome: 'Vermelho', quer: 'paixão',       alto: '#2B2450', meio: '#A9475F', baixo: '#FF8E58', brilho: '#FFC38C', noite: '#1B1230' },
  rosa:     { nome: 'Rosa',     quer: 'amor',         alto: '#3C3F78', meio: '#BF7BA3', baixo: '#FFBFAE', brilho: '#FFDCC8', noite: '#211F47' },
  verde:    { nome: 'Verde',    quer: 'esperança',    alto: '#0E3E50', meio: '#4E9893', baixo: '#F2DCA4', brilho: '#FFEDBE', noite: '#06242F' },
  azul:     { nome: 'Azul',     quer: 'serenidade',   alto: '#12366A', meio: '#5C90C2', baixo: '#F8D6BC', brilho: '#FFE9D2', noite: '#0A1E42' },
};

export const PASSOS = [['Despedida', 'lua'], ['Rumo', 'bussola'], ['Promessa', 'sol']];

// tipo: nota (0 a 10), texto, duelo (0 ou 1), promessa (true)
export const TOQUES = [
  { passo: 0, tipo: 'nota', pergunta: 'Que nota você dá para 2026?' },
  { passo: 0, tipo: 'texto', rotulo: 'Fica em 2026', icone: 'lua', pergunta: 'O que não entra em 2027?', ideias: ['A pressa', 'Reunião que era e-mail', 'Dizer sim para tudo', 'O medo de começar'] },
  { passo: 1, tipo: 'duelo', pergunta: 'O que faz mais falta?', opcoes: ['Dinheiro', 'Tempo'], icones: ['moeda', 'ampulheta'] },
  { passo: 1, tipo: 'duelo', pergunta: 'Como você entra no mar?', opcoes: ['Molho o pé antes', 'Corro e mergulho'], icones: ['gota', 'onda'] },
  { passo: 1, tipo: 'duelo', pergunta: 'E quem vai junto?', opcoes: ['A turma toda', 'Só eu e o horizonte'], icones: ['turma', 'horizonte'] },
  { passo: 1, tipo: 'texto', rotulo: 'Fazer mais', icone: 'coracao', pergunta: 'O que você quer fazer mais?', ideias: ['Dormir cedo', 'Dançar', 'Ler até o fim', 'Ir à praia'] },
  { passo: 1, tipo: 'texto', rotulo: 'Vitória no trabalho', icone: 'taca', pergunta: 'Que vitória no trabalho merece um brinde?', ideias: ['Uma promoção', 'Um emprego novo', 'Meu próprio negócio', 'Sair no horário'] },
  { passo: 1, tipo: 'texto', rotulo: 'Aprender', icone: 'livro', pergunta: 'O que você quer aprender?', ideias: ['Inglês, de vez', 'Usar IA', 'Falar em público', 'Excel sem pedir socorro'] },
  { passo: 1, tipo: 'texto', rotulo: 'Conhecer', icone: 'pino', pergunta: 'Que lugar precisa conhecer você?', ideias: ['Lençóis Maranhenses', 'Japão', 'A cidade dos meus avós', 'A academia do bairro'] },
  { passo: 1, tipo: 'texto', rotulo: 'Meu dinheiro', icone: 'moeda', pergunta: 'Que boa notícia o seu dinheiro vai dar?', ideias: ['Dívida zerada', 'Reserva de emergência', 'Viagem paga à vista', 'Sobrou no fim do mês'] },
  { passo: 2, tipo: 'texto', palavra: true, pergunta: 'Se 2027 coubesse em uma palavra?', ideias: ['Coragem', 'Leveza', 'Foco', 'Presença', 'Recomeço', 'Alegria'] },
  { passo: 2, tipo: 'promessa', pergunta: 'Segure o sol e prometa: pelo menos uma sai do papel.' },
];
export const FIM = TOQUES.length + 1;
const PALAVRA = TOQUES.findIndex((t) => t.palavra);
const DUELOS = TOQUES.flatMap((t, i) => (t.tipo === 'duelo' ? [i] : []));
export const ULTIMO_DUELO = DUELOS.at(-1);

const NOTAS = [[2, 'Sobreviveu. Isso já conta.'], [4, 'Teve segunda-feira demais.'], [6, 'Passou de ano, sem recuperação.'], [8, 'Foi bom. Pode admitir.'], [10, 'Conta para a gente como você fez.']];
export const comentario = (nota) => NOTAS.find(([ate]) => nota <= ate)[1];

const TIPOS = [
  [['Farol', 'Enxerga longe e não perde a rota.', 'farol'], ['Onda grande', 'Não espera o mar acalmar.', 'onda']],
  [['Maré cheia', 'Chega aos poucos e toma a praia.', 'mare'], ['Mar aberto', 'Quer espaço para descobrir.', 'veleiro']],
];
// Precisa dos três duelos; o último só muda a companhia.
export function tipoDoAno(respostas) {
  const [falta, entrada, junto] = DUELOS.map((i) => respostas[i]);
  if ([falta, entrada, junto].some((r) => r !== 0 && r !== 1)) return null;
  const [nome, frase, icone] = TIPOS[falta][entrada];
  return { nome, icone, frase: `${frase} ${junto ? 'No próprio ritmo.' : 'E leva a turma.'}` };
}

export const limite = (i) => (TOQUES[i].palavra ? 14 : MAX);
export const limpar = (t, max = MAX) => [...String(t ?? '').normalize('NFC').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
export const palavra = (e) => e.respostas[PALAVRA] || '';
const vazia = (t) => (t.tipo === 'texto' ? '' : null);

export const novo = () => ({ cor: '', onde: 0, nome: '', respostas: TOQUES.map(vazia), secretas: TOQUES.map(() => false) });

// O que veio do aparelho pode estar velho ou quebrado: só passa o que tem o formato certo.
export function recuperar(texto) {
  const e = novo();
  try {
    const s = JSON.parse(texto);
    if (CORES[s.cor]) e.cor = s.cor;
    if (Number.isInteger(s.onde) && s.onde >= 0 && s.onde <= FIM) e.onde = s.onde;
    e.nome = limpar(s.nome, 16);
    e.respostas = TOQUES.map((t, i) => {
      const r = s.respostas[i];
      if (t.tipo === 'texto') return limpar(r, limite(i));
      if (t.tipo === 'nota') return Number.isInteger(r) && r >= 0 && r <= 10 ? r : null;
      if (t.tipo === 'duelo') return r === 0 || r === 1 ? r : null;
      return r === true ? true : null;
    });
    e.secretas = TOQUES.map((_, i) => s.secretas[i] === true);
  } catch { return novo(); }
  if (e.onde > 0 && !e.cor) e.onde = 0;
  return e;
}

// As linhas do pôster. A secreta não leva o texto nem o tamanho dele.
export const metas = (e) => TOQUES.flatMap((t, i) => (t.rotulo && e.respostas[i]
  ? [{ i, rotulo: t.rotulo, icone: t.icone, secreta: e.secretas[i], texto: e.secretas[i] ? '' : e.respostas[i] }] : []));

export function email(e, data, url) {
  const tipo = tipoDoAno(e.respostas), linhas = [];
  if (palavra(e)) linhas.push(`Minha palavra: ${palavra(e)}`);
  if (tipo) linhas.push(`Meu tipo de ano: ${tipo.nome}. ${tipo.frase}`);
  if (e.respostas[0] !== null) linhas.push(`Nota de ${ANO - 1}: ${e.respostas[0]}`);
  if (linhas.length) linhas.push('');
  linhas.push(...metas(e).map(({ i, rotulo }) => `${rotulo}: ${e.respostas[i]}`));
  if (e.respostas.at(-1)) linhas.push('', 'E prometi: pelo menos uma sai do papel.');
  return {
    assunto: `Abrir em dezembro de ${ANO}: minhas metas`,
    corpo: [
      e.nome ? `Oi, ${e.nome}!` : 'Oi!', '',
      `Aqui é você, em ${data}. Foi isto que você quis para ${ANO}:`, '', ...linhas, '',
      'Guarde este e-mail. Em dezembro, abra e veja quantas viraram verdade.', '', url,
    ].join('\r\n'),
  };
}

export const linkApp = (para, m) =>
  `mailto:${encodeURIComponent(para)}?subject=${encodeURIComponent(m.assunto)}&body=${encodeURIComponent(m.corpo)}`;
export const linkGmail = (para, m) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(para)}&su=${encodeURIComponent(m.assunto)}&body=${encodeURIComponent(m.corpo)}`;

// Fecha o pôster: é a pergunta de quem postou para quem está vendo.
export const convite = (hoje) => (hoje.getFullYear() < ANO
  ? [`Antes que ${ANO - 1} acabe,`, 'o que você ainda quer me dizer?']
  : ['O que você ainda não me disse', `em ${ANO - 1}?`]);
