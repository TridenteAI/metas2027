// A praia: um só desenho em WebGL para o fundo ao vivo e para o pôster.
const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const FRAG = `
precision highp float;
uniform vec2 tela;
uniform float tempo, luz, onda, linha, solX, fundura; // fundura: o quanto o azul do alto desce até o horizonte
uniform vec3 alto, meio, baixo, brilho;

float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){
  float s = 0., a = .5; mat2 m = mat2(.8, .6, -.6, .8);
  for (int i = 0; i < 5; i++) { s += a * ruido(p); p = m * p * 2.03 + 7.1; a *= .5; }
  return s;
}
vec2 sol(){ return vec2(solX, mix(-.05, .062, luz)); }

vec3 ceu(vec2 r, bool nuvens){
  float y = max(r.y, 0.);
  float g = y * fundura;
  vec3 c = mix(baixo, meio, smoothstep(.0, .24, g));
  c = mix(c, alto, smoothstep(.1, .62, g));
  vec2 s = sol(); float d = length((r - s) * vec2(.8, 1.));
  c += brilho * (.5 * exp(-d * 5.) + .42 * exp(-d * 15.)) * (.3 + .7 * luz);
  if (nuvens) {
    vec2 q = vec2(r.x, 1.) / (y + .2) * vec2(1.25, 1.7);
    q += (fbm(r * 5. + 2.) - .5) * .55;                     // quebra as faixas retas
    float n = fbm(q * vec2(.8, 1.5) + vec2(tempo * .006, 3.));
    float fio = fbm(q * vec2(.5, 3.4) + vec2(tempo * .009, 11.));
    float m = smoothstep(.47, .78, n) * .8 + smoothstep(.5, .8, fio) * .42;
    m *= smoothstep(.0, .07, y) * smoothstep(.75, .3, y);
    float perto = exp(-d * 2.6);
    vec3 cor = mix(mix(c, meio, .5), mix(baixo, brilho, .55), clamp(perto * 1.5 - .12, 0., 1.));
    c = mix(c, cor, clamp(m, 0., .82));
  }
  c = mix(c, mix(brilho, vec3(1.), .4) * 2.3, smoothstep(.026, .017, length(r - s)) * step(0., r.y) * .94);
  // antes do sol, a cor recua e o azul da madrugada manda
  float cinza = dot(c, vec3(.3, .55, .15));
  vec3 noite = mix(vec3(cinza), alto, .45) * vec3(.4, .5, .72) + baixo * .16 * exp(-y * 9.);
  return mix(noite, c, .1 + .9 * luz);
}

void main(){
  vec2 r = vec2((gl_FragCoord.x - .5 * tela.x) / tela.y, gl_FragCoord.y / tela.y - linha);
  vec3 c;
  if (r.y >= 0.) c = ceu(r, true);
  else {
    float z = 1.6 / (-r.y + .0008), x = r.x * z;             // metros até a câmera
    float praia = 1.6 / (linha * .54);                       // onde o mar encontra a areia
    float vai = .55 * sin(tempo * .42) + .3 * sin(tempo * .23 + 1.) + onda * 2.3;
    float borda = praia - vai * praia * .12 + (fbm(vec2(x * .22, tempo * .045)) - .5) * praia * .3 + (fbm(vec2(x * 1.3, tempo * .1)) - .5) * .35;
    float longe = smoothstep(8., 160., z);

    // mar
    vec2 w = vec2(x * .5, z) ;
    float e = .06 + z * .004;
    vec2 a = w * vec2(.55, 1.1) + vec2(tempo * .12, tempo * .5), b = w * vec2(1.6, 3.1) + vec2(-tempo * .2, tempo * .8);
    float n0 = fbm(a) + .4 * fbm(b);
    float nz = fbm(a + vec2(0, e)) + .4 * fbm(b + vec2(0, e * 2.8)) - n0;
    float nx = fbm(a + vec2(e, 0)) + .4 * fbm(b + vec2(e * 2.8, 0)) - n0;
    vec2 inc = vec2(nx, nz) / e * mix(.085, .03, longe);
    vec2 refl = vec2(r.x + inc.x * .55, abs(-r.y * .85 + inc.y * .55) + .006);
    float fres = mix(.38, .9, pow(clamp(1. + r.y * 2.1, 0., 1.), 3.));
    vec3 fundo = mix(alto * .42, meio * .5, .3 + .3 * exp(-(z - praia) * .12)) * (.35 + .65 * luz);
    vec3 mar = mix(fundo, ceu(refl, false), fres);
    float trilha = exp(-abs(r.x - solX) * mix(9., 26., longe));
    mar += brilho * trilha * smoothstep(.1, .34, inc.y + .5 * inc.x + .07) * 1.1 * luz;

    // ondas que chegam
    float per = 9., f = z + tempo * .85 + (fbm(vec2(x * .1, z * .03 + 4.)) - .5) * 7.;
    float k = fract(f / per), id = floor(f / per);
    float forca = smoothstep(praia + 26., praia + 4., z) * smoothstep(.36, .62, ruido(vec2(x * .13 + id * 7.3, id * 3.1)) + .15);
    float face = smoothstep(.0, .1, k) * smoothstep(.27, .12, k);
    float crista = smoothstep(.13, .19, k) * smoothstep(.62, .2, k);
    float renda = smoothstep(.42, .68, fbm(vec2(x * 1.9, f * 2.2)) + crista * .34 - .06);
    vec3 espuma = mix(mix(meio, vec3(1.), .5), mix(baixo, vec3(1.), .5), .45 + .5 * exp(-abs(r.x - solX) * 3.)) * (.34 + .62 * luz);
    mar = mix(mar, fundo * .8 + brilho * .1 * luz, face * forca * .6);
    mar = mix(mar, espuma, crista * renda * forca * .85);

    // areia: molhada espelha o céu, seca fica fosca
    float grao = h21(floor(gl_FragCoord.xy)) - .5;
    float mancha = fbm(vec2(x * .8, z * 2.2));
    vec3 areia = mix(vec3(.52, .41, .33), baixo, .24) * (.2 + .56 * luz) * (.9 + .2 * mancha + .05 * grao);
    float molhada = smoothstep(praia * .5, praia * .8, z + (mancha - .5) * 1.1);
    vec3 espelho = ceu(vec2(r.x + (mancha - .5) * .014, -r.y * .9 + (mancha - .5) * .03), true);
    vec3 chao = mix(areia, areia * .42 + espelho * .56, molhada);

    float dentro = z - borda;                                // > 0 é água
    float fina = smoothstep(0., 2.6, dentro);
    vec3 agua = mix(mix(chao, espelho * .85, .5), mar, fina);
    float laco = fbm(vec2(x * 2.4, z * 3.4 - tempo * .25));
    float beira = smoothstep(-.03, .05, dentro) * smoothstep(.62, .04, dentro + (laco - .5) * .7);
    float restos = smoothstep(.54, .72, laco) * smoothstep(2.8, .2, dentro) * step(0., dentro) * .5;
    agua = mix(agua, espuma * 1.04, clamp(beira * .9 + restos, 0., .94));
    float sombra = smoothstep(-.16, 0., dentro) * step(dentro, 0.) * .28;
    c = mix(chao * (1. - sombra), agua, smoothstep(-.02, .03, dentro));
    c = mix(c, mix(baixo, meio, .35) * (.4 + .6 * luz), smoothstep(90., 900., z) * .5);  // névoa no horizonte
  }
  c = c / (1. + max(max(c.r, max(c.g, c.b)) - .82, 0.) * .75);
  c += (h21(gl_FragCoord.xy + 3.7) - .5) * .018;             // granulado leve evita faixas no degradê
  gl_FragColor = vec4(c, 1.);
}`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// Devolve a função que pinta, ou null quando o aparelho não tem WebGL.
export function praia(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const onde = Object.fromEntries(['tela', 'tempo', 'luz', 'onda', 'linha', 'solX', 'fundura', 'alto', 'meio', 'baixo', 'brilho'].map((n) => [n, u(n)]));
  return ({ tempo, luz, onda = 0, linha, solX, fundura, cor }) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(onde.tela, canvas.width, canvas.height);
    for (const [n, v] of Object.entries({ tempo, luz, onda, linha, solX, fundura })) gl.uniform1f(onde[n], v);
    for (const n of ['alto', 'meio', 'baixo', 'brilho']) gl.uniform3fv(onde[n], rgb(cor[n]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
