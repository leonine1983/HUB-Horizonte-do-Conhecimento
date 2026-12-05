// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-05');
//>>> TRECHO ORIGINAL 1
const HUB_TRIBO_GES_CFG = Object.freeze({ distMax: 60, duracaoFestaS: 14, tempoMisturaS: 0.5, medo: Object.freeze({ inclinar: 0.16, ombroX: -0.55, ombroZ: 0.5, cabecaBaixa: 0.2, tremor: 0.05, freq: 28 }), festa: Object.freeze({ pulo: 0.1, freq: 7, bracoAlto: 2.6, balanco: 0.18 }), intensidade: Object.freeze({ anciao: 0.8, curandeira: 1, cacador: 0.5, cozinheiro: 1, 'crianca-1': 1.4, 'crianca-2': 1.2 }), velocidadeFesta: Object.freeze({ 'crianca-1': 1.3, 'crianca-2': 1.2, anciao: 0.7 }) });
const HUB_TRIBO_GES_EST = { ativo: false, ligado: true, bases: {}, pesoMedo: {}, pesoFesta: {}, festaRestante: 0, festasVistas: 0, t: 0, aplicados: 0, quadros: 0, modo: 'neutro' };
function hubTriboGesPose(modo, id, t, idx, C){   // PURA → deltas sobre a pose-base { corpoRx, corpoY, cabRx, cabRz, odRx, odRz, oeRx, oeRz }
  C = C || HUB_TRIBO_GES_CFG; const z = { corpoRx: 0, corpoY: 0, cabRx: 0, cabRz: 0, odRx: 0, odRz: 0, oeRx: 0, oeRz: 0 }, ph = (+idx || 0) * 0.9;
  if(modo === 'medo'){ const m = C.medo, k = C.intensidade[id] || 1, tr = Math.sin(t * m.freq + ph) * m.tremor * k;
    return { corpoRx: m.inclinar * k, corpoY: 0, cabRx: m.cabecaBaixa * k, cabRz: tr, odRx: m.ombroX * Math.min(k, 1.2), odRz: -m.ombroZ * Math.min(k, 1.2), oeRx: m.ombroX * Math.min(k, 1.2), oeRz: m.ombroZ * Math.min(k, 1.2) }; }
  if(modo === 'festa'){ const f = C.festa, v = C.velocidadeFesta[id] || 1, s = Math.sin(t * f.freq * v + ph), c = Math.cos(t * f.freq * v + ph);
    return { corpoRx: 0, corpoY: Math.abs(s) * f.pulo, cabRx: -0.1, cabRz: c * f.balanco, odRx: -f.bracoAlto * (0.75 + 0.25 * s), odRz: -0.25, oeRx: -f.bracoAlto * (0.75 - 0.25 * s), oeRz: 0.25 }; }
  return z;
}
function hubTriboGesMistura(peso, alvo, dt, tempo){   // PURA → peso 0..1 aproximado de `alvo` (0 ou 1) com passo dt
  const p = +peso || 0, a = alvo ? 1 : 0, passo = (+dt || 0) / Math.max(0.05, +tempo || 0.5); if(a > p) return Math.min(a, p + passo); return Math.max(a, p - passo);
}
function hubTriboGesBase(Mo){   // captura 1x a pose-base de um morador
  const G = HUB_TRIBO_GES_EST; if(G.bases[Mo.id]) return G.bases[Mo.id]; const n = Mo.npc, P = n && n.P; if(!n || !n.corpo || !P || !P.cabeca || !P.bracoD || !P.bracoE) return null;
  const b = { corpoRx: n.corpo.rotation.x, corpoY: n.corpo.position.y, cabRx: P.cabeca.rotation.x, cabRz: P.cabeca.rotation.z, odRx: P.bracoD.ombro.rotation.x, odRz: P.bracoD.ombro.rotation.z, oeRx: P.bracoE.ombro.rotation.x, oeRz: P.bracoE.ombro.rotation.z };
  G.bases[Mo.id] = b; G.pesoMedo[Mo.id] = 0; G.pesoFesta[Mo.id] = 0; return b;
}
function hubTriboGesAplicar(Mo, pm, pf, t, idx){   // escreve base + peso×delta (festa e medo nunca juntos: o peso do outro vai a 0)
  const b = hubTriboGesBase(Mo); if(!b) return false; const n = Mo.npc, P = n.P, C = HUB_TRIBO_GES_CFG;
  const dm = hubTriboGesPose('medo', Mo.id, t, idx, C), df = hubTriboGesPose('festa', Mo.id, t, idx, C);
  n.corpo.rotation.x = b.corpoRx + dm.corpoRx * pm + df.corpoRx * pf; n.corpo.position.y = b.corpoY + dm.corpoY * pm + df.corpoY * pf;
  P.cabeca.rotation.x = b.cabRx + dm.cabRx * pm + df.cabRx * pf; P.cabeca.rotation.z = b.cabRz + dm.cabRz * pm + df.cabRz * pf;
  P.bracoD.ombro.rotation.x = b.odRx + dm.odRx * pm + df.odRx * pf; P.bracoD.ombro.rotation.z = b.odRz + dm.odRz * pm + df.odRz * pf;
  P.bracoE.ombro.rotation.x = b.oeRx + dm.oeRx * pm + df.oeRx * pf; P.bracoE.ombro.rotation.z = b.oeRz + dm.oeRz * pm + df.oeRz * pf; return true;
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const HUB_SERP_CFG = Object.freeze({
  candidatos: Object.freeze([[-18, -12], [0, -20], [-22, 2], [16, -16], [-12, -24], [22, -6]]),   // dentro do Vale Central (raio 30), longe do início (0,18) e dos 4 caminhos; usa o 1º que couber
  alvoOlhar: Object.freeze([0, 18]), yMin: 0.3, difMax: 0.9, folgaObstaculo: 4, escala: 1,
  distCriar: 70, distVisivel: 110, hz: 12, tentativas: 6, intervaloTentativa: 5, linguaCada: 3.2, linguaDura: 0.25, nt: 120, nr: 14, manchas: 14,
  cores: Object.freeze({ A: 0x2fcfae, B: 0x25b496, barriga: 0xfff0c4, mancha: 0xffd23f })
});
const HUB_SERP_FIXOS = Object.freeze([[-3.55, .47, -.35], [-3.10, .42, -1.15], [-2.15, .40, -1.55], [-1.00, .40, -1.50], [.15, .40, -1.18], [1.15, .42, -.55], [1.65, .43, .35], [1.35, .44, 1.10], [.35, .43, 1.55], [-.85, .43, 1.35], [-1.60, .46, .70], [-1.65, .55, -.05]]);
const HUB_SERP_ALTO = Object.freeze([[-1.55, .85, -.50], [-1.35, 1.35, -.82], [-1.05, 1.95, -1.00], [-.65, 2.55, -.93], [-.20, 3.00, -.65], [.28, 3.25, -.22], [.85, 3.30, .28], [1.38, 3.18, .70]]);
const HUB_SERP_EST = { ativo: false, ligado: true, grupo: null, corpo: null, cabeca: null, lingua: null, manchas: null, buf: null, pos: null, yaw: 0, tentativas: 0, espera: 0, semLugar: false, vt: 0, acc: 0, quadros: 0, malhas: 0, msMalha: 0, visivel: false, erro: null, geos: [], mats: [] };
function _hsSub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function _hsDot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function _hsCruz(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function _hsNorm(a){ const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function _hsEase(a, b, x){ const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function _hsCR(p0, p1, p2, p3, u){   // PURA: Catmull-Rom centrípeta (Barry-Goldman) entre p1 e p2, u em [0,1]
  const d = function(a, b){ return Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])) || 1e-4; };
  const t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), t = t1 + (t2 - t1) * u;
  const mix = function(a, b, ta, tb){ const k = (t - ta) / (tb - ta); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  const A1 = mix(p0, p1, 0, t1), A2 = mix(p1, p2, t1, t2), A3 = mix(p2, p3, t2, t3), B1 = mix(A1, A2, 0, t2), B2 = mix(A2, A3, t1, t3);
  const k = (t - t1) / (t2 - t1); return [B1[0] + (B2[0] - B1[0]) * k, B1[1] + (B2[1] - B1[1]) * k, B1[2] + (B2[2] - B1[2]) * k];
}
function hubSerpCurva(P, sub){   // PURA: polilinha densa + comprimentos acumulados (parametrização por comprimento de arco)
  sub = sub || 12; const n = P.length, pts = [];
  for(let i = 0; i < n - 1; i++){
    const p0 = i > 0 ? P[i - 1] : [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1], 2 * P[0][2] - P[1][2]];
    const p3 = i < n - 2 ? P[i + 2] : [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1], 2 * P[n - 1][2] - P[n - 2][2]];
    for(let k = 0; k < sub; k++) pts.push(_hsCR(p0, P[i], P[i + 1], p3, k / sub));
  }
  pts.push(P[n - 1].slice()); const cum = [0]; for(let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return { pts: pts, cum: cum, L: cum[cum.length - 1] };
}
function hubSerpQuadros(c, nt){   // PURA: quadros com 'cima' do mundo projetado (barriga sempre para baixo, cabeça em pé) → [{p, tan, b, side}] (nt+1)
  const F = [], n = c.pts.length; let b = [0, 1, 0], j = 0;
  for(let i = 0; i <= nt; i++){
    const s = (i / nt) * c.L; while(j < n - 2 && c.cum[j + 1] < s) j++;
    const seg = (c.cum[j + 1] - c.cum[j]) || 1, k = Math.min(1, Math.max(0, (s - c.cum[j]) / seg)), a = c.pts[j], z = c.pts[j + 1];
    const p = [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k, a[2] + (z[2] - a[2]) * k];
    const tan = _hsNorm(_hsSub(c.pts[Math.min(n - 1, j + 2)], c.pts[Math.max(0, j - 1)]));
    const du = tan[1], ref = Math.abs(du) < 0.95 ? [0, 1, 0] : b, d = _hsDot(ref, tan); b = _hsNorm([ref[0] - tan[0] * d, ref[1] - tan[1] * d, ref[2] - tan[2] * d]);   // 'cima' do mundo projetado (sem torção acumulada na espiral); perto da vertical, mantém o quadro anterior
    F.push({ p: p, tan: tan, b: b, side: _hsNorm(_hsCruz(tan, b)) });
  }
  return F;
}
function hubSerpRaio(s, L){   // PURA: cauda fina → corpo → pescoço
  const d = L - s, corpo = 0.18 + (0.44 - 0.18) * _hsEase(0, 5, s), r = 0.30 + (corpo - 0.30) * _hsEase(3.5, 7, d);
  return r * Math.pow(_hsEase(0, 1.4, s), 0.55) + 0.02;
}
function hubSerpMontar(F, L, buf, cores, nt, nr){   // PURA: preenche pos/nor/col (Float32Array) do tubo; devolve nº de vértices
  for(let i = 0; i <= nt; i++){
    const f = F[i], s = (i / nt) * L, r = hubSerpRaio(s, L), cor = (Math.floor(s / 0.45) % 2) ? cores.A : cores.B;
    for(let j = 0; j < nr; j++){
      const a = (j / nr) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), vs = sn < -0.3 ? 0.85 : 1, k = (i * nr + j) * 3;
      buf.pos[k] = f.p[0] + f.side[0] * c * r + f.b[0] * sn * r * vs; buf.pos[k + 1] = f.p[1] + f.side[1] * c * r + f.b[1] * sn * r * vs; buf.pos[k + 2] = f.p[2] + f.side[2] * c * r + f.b[2] * sn * r * vs;
      buf.nor[k] = f.side[0] * c + f.b[0] * sn; buf.nor[k + 1] = f.side[1] * c + f.b[1] * sn; buf.nor[k + 2] = f.side[2] * c + f.b[2] * sn;
      const cc = sn < -0.45 ? cores.barriga : cor; buf.col[k] = cc[0]; buf.col[k + 1] = cc[1]; buf.col[k + 2] = cc[2];
    }
  }
  return (nt + 1) * nr;
}
function hubSerpPontos(t){   // PURA: pontos do caminho no instante t (espiral fixa + pescoço arqueado balançando devagar)
  const out = HUB_SERP_FIXOS.map(function(p){ return p.slice(); }), n = HUB_SERP_ALTO.length;
  for(let i = 0; i < n; i++){ const w = Math.pow(i / (n - 1), 2), p = HUB_SERP_ALTO[i]; out.push([p[0] + Math.sin(t * .9) * .12 * w, p[1] + Math.sin(t * 1.6) * .03 * w, p[2] + Math.sin(t * 1.3) * .22 * w]); }
  return out;
}
function hubSerpYaw(px, pz, tx, tz){ return Math.atan2(-(tz - pz), tx - px); }   // PURA: gira o grupo para a cabeça (+x local) apontar para (tx,tz); rotation.y do THREE
function hubSerpPosicao(altura, agua, obst, cfg){   // PURA: 1º candidato cujos pontos do corpo (já girados) estão em terra, quase planos e longe de obstáculos → {x,z,y,yaw,idx} | null
  const cands = cfg.candidatos;
  for(let ci = 0; ci < cands.length; ci++){
    const px = cands[ci][0], pz = cands[ci][1], yaw = hubSerpYaw(px, pz, cfg.alvoOlhar[0], cfg.alvoOlhar[1]), cs = Math.cos(yaw), sn = Math.sin(yaw);
    const amostras = [[0, 0]].concat(HUB_SERP_FIXOS.map(function(p){ return [p[0], p[2]]; })).concat([[HUB_SERP_ALTO[7][0], HUB_SERP_ALTO[7][2]]]);
    let ok = true, mn = Infinity, mx = -Infinity, soma = 0;
    for(let i = 0; i < amostras.length && ok; i++){
      const x = px + amostras[i][0] * cs + amostras[i][1] * sn, z = pz - amostras[i][0] * sn + amostras[i][1] * cs; let y = NaN, ag = true;
      try{ y = +altura(x, z); }catch(e){ ok = false; break; } try{ ag = agua ? !!agua(x, z) : false; }catch(e){ ag = true; }
      if(ag || !isFinite(y) || y < cfg.yMin){ ok = false; break; } mn = Math.min(mn, y); mx = Math.max(mx, y); soma += y;
      for(let o = 0; o < obst.length; o++){ if(Math.hypot(x - obst[o].x, z - obst[o].z) < (obst[o].r || 0) + cfg.folgaObstaculo){ ok = false; break; } }
    }
    if(ok && mx - mn <= cfg.difMax) return { x: px, z: pz, y: soma / amostras.length, yaw: yaw, idx: ci };
  }
  return null;
}
function hubSerpFundir(partes){   // THREE: funde peças (geometria + cor + posição/rotação/escala) em 1 BufferGeometry com cor por vértice
  const pos = [], nor = [], col = [], idx = []; let base = 0; const m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), c = new THREE.Color();
  partes.forEach(function(p){
    const g = p.geo, r = p.rot || [0, 0, 0], s = p.esc || [1, 1, 1];
    m4.compose(new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]), q.setFromEuler(e.set(r[0], r[1], r[2])), new THREE.Vector3(s[0], s[1], s[2])); g.applyMatrix4(m4); c.set(p.cor);
    const pa = g.attributes.position, na = g.attributes.normal, ix = g.index;
    for(let i = 0; i < pa.count; i++){ pos.push(pa.getX(i), pa.getY(i), pa.getZ(i)); nor.push(na.getX(i), na.getY(i), na.getZ(i)); col.push(c.r, c.g, c.b); }
    for(let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + base); base += pa.count; g.dispose();
  });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx); return G;
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const HUB_SERP4_CFG = Object.freeze({ passo: .45, raioMax: .5, raioMin: .22, folga: 1.1, alcance: 2.0, alcancePescoco: 1.2, dzMax: 2.6, pico: .6, rearme: .2, aviso: .3, fracaoVida: .1, invul: 1.5, kbDist: 1.2, kbDur: .25, saltoLivre: 1.1, nome: 'Serpente do Vale' });
const HUB_SERP4_EST = { colisao: true, dano: true, aplicado: false, erro: null, chave: '', circulos: [], empurroes: 0, ejecoes: 0, golpes: 0, acertos: 0, bloqueados: 0, viuAviso: false, tentou: false, contou: false, kb: null, ultimo: null, dentroAlcance: false };
function hubSerpMundo(px, pz, yaw, esc, lx, lz){ const c = Math.cos(yaw), s = Math.sin(yaw); return [px + (lx * c + lz * s) * esc, pz + (-lx * s + lz * c) * esc]; }   // PURA: local do grupo → mundo (inverso exato de hubSerpLocal)
function hubSerpCirculos(pontos, pos, yaw, esc, C){   // PURA: polilinha do corpo (pontos locais [x,y,z]) → círculos de colisão no MUNDO [{x,z,r}], espaçados ≤ C.passo; raio cresce da cauda (fina) ao corpo
  const out = [], n = pontos.length; let total = 0; for(let i = 1; i < n; i++) total += Math.hypot(pontos[i][0] - pontos[i - 1][0], pontos[i][2] - pontos[i - 1][2]); if(!(total > 0)) return out;
  let acc = 0; for(let i = 0; i < n - 1; i++){ const a = pontos[i], b = pontos[i + 1], len = Math.hypot(b[0] - a[0], b[2] - a[2]), k = Math.max(1, Math.ceil(len / C.passo));
    for(let j = 0; j < k; j++){ const u = j / k, f = (acc + len * u) / total, w = hubSerpMundo(pos.x, pos.z, yaw, esc, a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u);
      out.push({ x: w[0], z: w[1], r: (C.raioMin + (C.raioMax - C.raioMin) * Math.min(1, f * 2.2)) * C.folga * esc }); } acc += len; }
  const L = pontos[n - 1], w = hubSerpMundo(pos.x, pos.z, yaw, esc, L[0], L[2]); out.push({ x: w[0], z: w[1], r: C.raioMax * .8 * C.folga * esc }); return out;
}
function hubSerpEmpurrar(x, z, circ, raioAv){   // PURA: empurra (x,z) para fora de cada círculo (mesma lógica radial do jogo), até 3 passes; se ainda sobrar sobreposição (ex.: teleportado para dentro da espiral), EJETA radialmente para fora do conjunto → {x,z,n,ejetou}
  let px = x, pz = z, n = 0; for(let ps = 0; ps < 3; ps++){ let mexeu = false; for(let i = 0; i < circ.length; i++){ const o = circ[i], dx = px - o.x, dz = pz - o.z, d = Math.hypot(dx, dz), m = o.r + raioAv;
    if(d < m){ if(d > 0.0001){ px = o.x + dx / d * m; pz = o.z + dz / d * m; } else { px = o.x + m; } n++; mexeu = true; } } if(!mexeu) break; }
  let ejetou = false; if(n > 0 && circ.some(function(o){ return Math.hypot(px - o.x, pz - o.z) < o.r + raioAv - 1e-6; })){ let cx = 0, cz = 0; circ.forEach(function(o){ cx += o.x; cz += o.z; }); cx /= circ.length; cz /= circ.length; let R = 0; circ.forEach(function(o){ R = Math.max(R, Math.hypot(o.x - cx, o.z - cz) + o.r); });
    let dx = px - cx, dz = pz - cz, d = Math.hypot(dx, dz); if(d < 1e-4){ dx = 1; dz = 0; d = 1; } px = cx + dx / d * (R + raioAv + .05); pz = cz + dz / d * (R + raioAv + .05); ejetou = true; }
  return { x: px, z: pz, n: n, ejetou: ejetou };
}
function hubSerpDistSeg(px, pz, ax, az, bx, bz){ const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, u = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)) : 0; return Math.hypot(px - (ax + dx * u), pz - (az + dz * u)); }   // PURA: distância ponto–segmento (xz)
function hubSerpAcertou(cab, jog, golpe, viuAviso, jaTentou, C){   // PURA: o golpe acerta AGORA? (pico, aviso visto, 1x por golpe; alcance da cabeça OU do pescoço estendido; vertical da cabeça)
  if(!(golpe > C.pico) || !viuAviso || jaTentou) return false; if(Math.abs(jog.y - cab.y) > C.dzMax) return false;
  return Math.hypot(jog.x - cab.x, jog.z - cab.z) <= C.alcance || (cab.ax !== undefined && hubSerpDistSeg(jog.x, jog.z, cab.ax, cab.az, cab.x, cab.z) <= C.alcancePescoco);
}
function hubSerpDanoPontos(vidaMax, C){ return Math.max(1, Math.round((+vidaMax > 0 ? +vidaMax : 100) * C.fracaoVida)); }//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const NARRATIVA_FRAGMENTOS = [
  { id:'logica', npcId:'professor_marcos', nome:'Fragmento da Lógica', competencia:'Pensamento Computacional',
    meta:5, obterProgresso:(e)=> e.quizzesCorretos||0,
    tipoDesafio:'quiz', eixoQuiz:'pensamento_computacional',
    resumoDesafio:'Provar que você domina a lógica, acertando perguntas do Quiz BNCC sobre Pensamento Computacional.',
    fraseCondicao:(meta,prog)=> `Preciso que você prove que domina a lógica: acerte ${meta} perguntas do Quiz BNCC (já acertou ${prog}/${meta}).`,
    fraseEntrega:'Impressionante! Sua lógica é afiada. Aqui está o Fragmento da Lógica — guarde-o bem.' },
  { id:'digital', npcId:'ferreiro_joao', nome:'Fragmento do Mundo Digital', competencia:'Mundo Digital',
    meta:3, obterProgresso:(e)=> e.itensFabricados||0,
    tipoDesafio:'tarefa',
    // os 3 textos abaixo passam a citar a Oficina como o local oficial de
    // forja (ela existe desde a Etapa 3 e a bancada física mora lá desde
    // a Etapa 4). O parêntese "(ou pela tecla K, de qualquer lugar)" foi
    // adicionado porque é tecnicamente verdade e já era verdade ANTES
    // desta etapa: o painel de Fabricação (alternarPainelFabricacao,
    // tecla K) é um atalho global, sem checagem de proximidade — abre de
    // qualquer ponto do mapa (ver handler de teclado). Sem essa ressalva,
    // o texto sugeriria uma obrigação de visitar a Oficina que o sistema
    // não impõe de fato, e um jogador que já progrediu fabricando à
    // distância acharia o texto contraditório com sua própria experiência.
    resumoDesafio:'Fabricar itens na Oficina do Ferreiro (ou pela tecla K, de qualquer lugar) para provar que você entende de ferramentas.',
    fraseCondicao:(meta,prog)=> `Fabrique ${meta} itens na minha Oficina (ou pela tecla K, de qualquer lugar) e prove que entende de ferramentas (${prog}/${meta} até agora).`,
    fraseEntrega:'Sua forja na Oficina é digna! Receba o Fragmento do Mundo Digital.' },
  { id:'cultura', npcId:'bibliotecaria_ana', nome:'Fragmento da Cultura Digital', competencia:'Cultura Digital',
    meta:3, obterProgresso:(e)=> (e.tesourosColetados||[]).length,
    tipoDesafio:'tarefa',
    resumoDesafio:'Colecionar tesouros espalhados pelo mundo, cada um guardando um pedaço da nossa cultura.',
    fraseCondicao:(meta,prog)=> `Colecione ${meta} tesouros espalhados pelo mundo — cada um guarda um pedaço da nossa cultura (${prog}/${meta}).`,
    fraseEntrega:'Que coleção maravilhosa! Aqui está o Fragmento da Cultura Digital.' },
  { id:'financeira', npcId:'prefeita_lucia', nome:'Fragmento da Educação Financeira', competencia:'Educação Financeira',
    meta:200, doacao:true, obterProgresso:(e)=> Math.min(e.moedas||0, 200),
    tipoDesafio:'tarefa',
    resumoDesafio:'Doar moedas para ajudar a vila e provar que você entende de recursos e planejamento.',
    fraseCondicao:(meta,prog)=> `A vila precisa de recursos. Doe ${meta} 🪙 e receberá o Fragmento da Educação Financeira (você tem ${prog} 🪙).`,
    fraseEntrega:'Obrigada por cuidar da nossa vila! Aqui está o Fragmento da Educação Financeira.' },
  { id:'coragem', npcId:'vigia_pedro', nome:'Fragmento da Coragem', competencia:'Segurança Digital',
    meta:15, obterProgresso:(e)=> e.malignosDerrotadosTotal||0,
    tipoDesafio:'tarefa',
    resumoDesafio:'Derrotar NFTs malignos pelo mundo e provar que você sabe se defender das ameaças digitais.',
    fraseCondicao:(meta,prog)=> `Derrote ${meta} NFTs malignos e prove que sabe se defender das ameaças digitais (${prog}/${meta}).`,
    fraseEntrega:'Muito corajoso! Receba o Fragmento da Coragem.' },
];
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function criarTransportePostalWebRTC(){
  let pc = null;            // RTCPeerConnection ativa (null se nunca conectou)
  let canal = null;         // RTCDataChannel ativo
  let callbackRecebimento = null;
  let callbackStatus = null;
  let statusAtual = 'desconectado'; // 'desconectado' | 'aguardando' | 'conectado'
  let callbackPlacar = null;
  function notificarStatus(novo){
    statusAtual = novo;
    if(callbackStatus) callbackStatus(novo);
  }
  function configurarCanal(c){
    canal = c;
    canal.onopen = ()=> notificarStatus('conectado');
    canal.onclose = ()=> notificarStatus('desconectado');
    canal.onerror = ()=> notificarStatus('desconectado');
    // tipos de mensagem — carta postal e placar — distinguidos pelo
    // sem `tipo`) continuam tratadas como carta por compatibilidade, já
    // que era o único tipo que existia antes desta versão.
    canal.onmessage = (ev)=>{
      try{
        const msg = JSON.parse(ev.data);
        if(msg && msg.tipo === 'placar'){
          if(callbackPlacar) callbackPlacar(msg);
        } else {
          if(callbackRecebimento) callbackRecebimento(msg);
        }
      }catch(e){ /* mensagem que não é válida: ignora, não derruba a conexão */ }
    };
  }
  function novaConexao(){
    // O STUN é opcional (LAN pura funciona sem ele) — mantido só como
    // rede de segurança pra NAT mais complicado. Nenhum dado de carta
    // passa por ele, só metadados de descoberta de endereço de rede.
    return new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
  }
  // WebRTC gera candidatos ICE de forma assíncrona; esperamos o
  // gathering terminar pra empacotar TUDO (oferta/resposta + candidatos)
  // num único código de texto, em vez de exigir troca de vários
  // pedaços — mais simples pro jogador copiar/colar uma vez só.
  function aguardarGatheringCompleto(conexao){
    if(conexao.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise(resolve=>{
      function verificar(){
        if(conexao.iceGatheringState === 'complete'){
          conexao.removeEventListener('icegatheringstatechange', verificar);
          resolve();
        }
      }
      conexao.addEventListener('icegatheringstatechange', verificar);
    });
  }
  async function criarConexaoComoHost(){
    pc = novaConexao();
    configurarCanal(pc.createDataChannel('cartas-postais'));
    notificarStatus('aguardando');
    const oferta = await pc.createOffer();
    await pc.setLocalDescription(oferta);
    await aguardarGatheringCompleto(pc);
    return btoa(JSON.stringify(pc.localDescription));
  }
  async function conectarComoConvidado(codigoOferta){
    pc = novaConexao();
    pc.ondatachannel = (ev)=> configurarCanal(ev.channel);
    const oferta = JSON.parse(atob(codigoOferta.trim()));
    await pc.setRemoteDescription(oferta);
    const resposta = await pc.createAnswer();
    await pc.setLocalDescription(resposta);
    await aguardarGatheringCompleto(pc);
    notificarStatus('aguardando');
    return btoa(JSON.stringify(pc.localDescription));
  }
  async function finalizarConexaoHost(codigoResposta){
    if(!pc) return;
    const resposta = JSON.parse(atob(codigoResposta.trim()));
    await pc.setRemoteDescription(resposta);
  }
  function estaConectado(){ return statusAtual === 'conectado'; }
  function enviarCarta(carta){
    if(!estaConectado()) return false;
    canal.send(JSON.stringify(Object.assign({ tipo: 'carta' }, carta)));
    return true;
  }
  // marcada com tipo:'placar' pra não ser confundida com carta no
  // onmessage acima.
  function enviarPlacar(placar){
    if(!estaConectado()) return false;
    canal.send(JSON.stringify(Object.assign({ tipo: 'placar' }, placar)));
    return true;
  }
  function aoReceberCarta(cb){ callbackRecebimento = cb; }
  function aoReceberPlacar(cb){ callbackPlacar = cb; }
  function aoMudarStatus(cb){ callbackStatus = cb; }
  function encerrar(){
    if(canal) try{ canal.close(); }catch(e){}
    if(pc) try{ pc.close(); }catch(e){}
    pc = null; canal = null;
    notificarStatus('desconectado');
  }
  return { criarConexaoComoHost, conectarComoConvidado, finalizarConexaoHost, estaConectado, enviarCarta, aoReceberCarta, enviarPlacar, aoReceberPlacar, aoMudarStatus, encerrar };
}
// Fachada estável consumida pelo painel — ver comentário "CAMADA DE
// TRANSPORTE ABSTRATA" acima. typeof RTCPeerConnection checado porque
// alguns navegadores/webviews embarcados podem não suportar WebRTC; o
// painel trata transportePostalSuportado === false mostrando um aviso em
// vez de travar.
const transportePostalSuportado = (typeof RTCPeerConnection !== 'undefined');
const TransportePostal = {
  impl: transportePostalSuportado ? criarTransportePostalWebRTC() : null,
  estaConectado(){ return !!(this.impl && this.impl.estaConectado()); },
  enviarCarta(carta){ return this.impl ? this.impl.enviarCarta(carta) : false; },
  aoReceberCarta(cb){ if(this.impl) this.impl.aoReceberCarta(cb); },
  // usado pelas Cartas Postais, agora também carrega o placar (nome/
  // nível/xp) de cada jogador conectado. Ver bloco "PLACAR LOCAL" mais
  // abaixo — reaproveita 100% da sinalização manual (host/convidado) já
  // existente, sem exigir uma segunda troca de código.
  enviarPlacar(placar){ return this.impl ? this.impl.enviarPlacar(placar) : false; },
  aoReceberPlacar(cb){ if(this.impl) this.impl.aoReceberPlacar(cb); },
  aoMudarStatus(cb){ if(this.impl) this.impl.aoMudarStatus(cb); },
  encerrar(){ if(this.impl) this.impl.encerrar(); },
};
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function criarConexaoMundoCompartilhado(){
  let pc = null, canal = null;
  let cbStatus = null, cbPosicao = null, cbInstancia = null;
  let statusAtual = 'desconectado';
  function notificar(s){ statusAtual = s; if(cbStatus) cbStatus(s); }
  function configurarCanal(c){
    canal = c;
    canal.onopen = ()=> notificar('conectado');
    canal.onclose = ()=> notificar('desconectado');
    canal.onerror = ()=> notificar('desconectado');
    canal.onmessage = (ev)=>{
      try{
        const m = JSON.parse(ev.data);
        if(m && m.t === 'pos' && cbPosicao) cbPosicao(m);
        if(m && m.t === 'inst' && cbInstancia) cbInstancia(!!m.dentro);
      }catch(e){ /* mensagem inválida — ignora, não derruba a conexão */ }
    };
  }
  function novaConexao(){
    return new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
  }
  function aguardarGatheringSala(conexao){
    if(conexao.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise(resolve=>{
      function verificar(){
        if(conexao.iceGatheringState === 'complete'){
          conexao.removeEventListener('icegatheringstatechange', verificar);
          clearTimeout(tempoMaximo);
          resolve();
        }
      }
      conexao.addEventListener('icegatheringstatechange', verificar);
      // este timeout, esta Promise só resolvia quando `iceGatheringState`
      // chegasse a 'complete' — e isso inclui esperar o navegador tentar
      // contatar o STUN público (`stun.l.google.com`, ver `novaConexao()`)
      // pra achar o candidato "srflx" (endereço visível de fora da rede).
      // Numa Wi-Fi só local, sem internet ou com essa porta bloqueada, essa
      // tentativa podia nunca terminar (ou demorar demais) — e como não
      // havia timeout, `criarComoHost`/`entrarComoConvidado` ficavam
      // travados no `await` pra sempre, o painel continuava mostrando
      // "gerando…" e o <canvas> do QR nunca era desenhado. Na MESMA rede
      // local, os candidatos "host" (IP local) já bastam pra conectar —
      // eles chegam quase instantaneamente, bem antes do STUN — então
      // depois de 2.5s seguimos com o que já foi coletado até aqui em vez
      // de esperar o STUN externo, que aqui é só um bônus, não requisito.
      const tempoMaximo = setTimeout(resolve, 2500);
    });
  }
  async function criarComoHost(){
    pc = novaConexao();
    configurarCanal(pc.createDataChannel('mundo-compartilhado'));
    notificar('aguardando');
    const oferta = await pc.createOffer();
    await pc.setLocalDescription(oferta);
    await aguardarGatheringSala(pc);
    return btoa(JSON.stringify(pc.localDescription));
  }
  async function entrarComoConvidado(codigoOferta){
    pc = novaConexao();
    pc.ondatachannel = (ev)=> configurarCanal(ev.channel);
    const oferta = JSON.parse(atob(codigoOferta.trim()));
    await pc.setRemoteDescription(oferta);
    const resposta = await pc.createAnswer();
    await pc.setLocalDescription(resposta);
    await aguardarGatheringSala(pc);
    notificar('aguardando');
    return btoa(JSON.stringify(pc.localDescription));
  }
  async function finalizarComoHost(codigoResposta){
    if(!pc) return;
    const resposta = JSON.parse(atob(codigoResposta.trim()));
    await pc.setRemoteDescription(resposta);
  }
  function estaConectado(){ return statusAtual === 'conectado'; }
  function enviarPosicao(p){
    if(!estaConectado()) return false;
    try{ canal.send(JSON.stringify(Object.assign({ t:'pos' }, p))); return true; }catch(e){ return false; }
  }
  // posição, que só sai a cada 0.1s) que o jogador local entrou/saiu de uma
  // casa ou caverna — ver `cbInstancia` mais abaixo. Sem isto, o avatar
  // remoto continuava recebendo `pos` em coordenadas LOCAIS da instância
  // (cenaInterior/cenaCavernaInterior usam o mesmo (x,y,z) pequeno da
  // caverna/casa, não o mundo principal) e "pulava" pra perto da origem do
  // mapa do outro lado — bug registrado como pendência no comentário da
  // Fase 5, corrigido aqui reaproveitando o MESMO canal (novo tipo de
  // mensagem, igual `tipo:'placar'` já fazia noutro sistema).
  function enviarInstancia(dentro){
    if(!estaConectado()) return false;
    try{ canal.send(JSON.stringify({ t:'inst', dentro: !!dentro })); return true; }catch(e){ return false; }
  }
  function aoReceberPosicao(cb){ cbPosicao = cb; }
  function aoReceberInstancia(cb){ cbInstancia = cb; }
  function aoMudarStatus(cb){ cbStatus = cb; }
  function encerrar(){
    if(canal) try{ canal.close(); }catch(e){}
    if(pc) try{ pc.close(); }catch(e){}
    pc = null; canal = null;
    notificar('desconectado');
  }
  return { criarComoHost, entrarComoConvidado, finalizarComoHost, estaConectado, enviarPosicao, enviarInstancia, aoReceberPosicao, aoReceberInstancia, aoMudarStatus, encerrar };
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const COR_RASTRO_MISSAO = 0xc9a6ff; // mesma cor decidida em R3.1, lida como uniform do shader
const TAMANHO_MIN_RASTRO_MISSAO = 0.16; // faixa de variação de tamanho por partícula (R4.1)
const TAMANHO_MAX_RASTRO_MISSAO = 0.30;
const BRILHO_MIN_RASTRO_MISSAO = 0.45; // faixa de brilho BASE por partícula (R4.1) — o valor sorteado aqui é o "pico" da pulsação de R4.2, antes de somar a onda de R5.1
const BRILHO_MAX_RASTRO_MISSAO = 1.0;
const OPACIDADE_GERAL_RASTRO_MISSAO = 0.85; // uniform uOpacidadeGeral, multiplica o brilho por-partícula já pulsante+com onda
const FATOR_MINIMO_PULSACAO_RASTRO_MISSAO = 0.35; // R4.2: piso da pulsação individual — nunca some por completo
const VELOCIDADE_MIN_PULSACAO_RASTRO_MISSAO = 1.0; // R4.2: faixa de velocidade individual da pulsação por partícula
const VELOCIDADE_MAX_PULSACAO_RASTRO_MISSAO = 2.2;
const VELOCIDADE_ONDA_RASTRO_MISSAO = 0.15; // NOVO (R5.1): fração do caminho percorrida pela onda por segundo — em ~6,7s a onda atravessa o caminho inteiro e recomeça (valor inicial do uniform uVelocidadeOnda, ajustável depois sem recompilar o shader)
const LARGURA_ONDA_RASTRO_MISSAO = 0.08; // NOVO (R5.1): "espessura" da onda em fração do caminho — quanto menor, mais fina/pontual a onda parece; valor inicial do uniform uLarguraOnda
const FORCA_ONDA_RASTRO_MISSAO = 0.6; // NOVO (R5.1): quanto de brilho EXTRA a onda soma no seu pico, por cima da pulsação de R4.2 — valor inicial do uniform uForcaOnda
// =====================================================================
// frente R7 "Trecho Visível Dinâmico"). Objetivo: revelar só um trecho
// do rastro à frente do jogador; o trecho já percorrido desaparece
// GRADUALMENTE atrás (não some de repente). DECISÃO DE ARQUITETURA:
// reaproveitar o MESMO atributo `aIndiceNoCaminho` já criado em R5.1
// (posição relativa 0→1 de cada partícula ao longo do caminho, hoje
// usado só pra onda viajante) em vez de criar um atributo novo — ele
// já representa exatamente "onde no caminho esta partícula está",
// que é a mesma informação de que a revelação progressiva precisa.
// Ao contrário de R6.1 (que evitou mexer em código genérico JÁ EM
// PRODUÇÃO fora da frente), aqui a alteração é dentro da PRÓPRIA
// frente, em cima de uma etapa anterior da mesma frente (R5.1) — mesmo
// padrão já usado por R4.2 (que estendeu o shader de R4.1) e por R5.1
// (que estendeu o shader de R4.2): construir em cima do shader
// existente, não duplicar.
// COMO FUNCIONA: um novo uniform `uIndiceJogador` (0..1, mesma escala
// de `aIndiceNoCaminho`) representa em que ponto do caminho o jogador
// está agora — calculado fora do shader por
// `obterIndiceMaisProximoNoCaminho()` (função nova, pura, sem THREE,
// testável isoladamente) e alimentado por
// `atualizarUniformesRastroMissao(tempoTotal, posicaoJogador)`, que
// ganhou um 2º parâmetro OPCIONAL — mesmo padrão de retrocompatibilidade
// já usado no 3º parâmetro de `atualizarMarcadorFimRastroMissao()`
// (R6.2): chamada só com `tempoTotal` continua funcionando sem quebrar
// (uniform mantém o valor anterior/sentinela).
// SENTINELA `uIndiceJogador = -1.0` (valor inicial, no boot): significa
// "posição do jogador ainda não é conhecida pelo shader" — nesse caso
// o `fatorRevelacao` é forçado a `1.0` pra TODAS as partículas
// (comportamento idêntico a R5.1/R6.2, rastro inteiro visível, sem
// revelação progressiva). Isso preserva a garantia de "zero efeito
// visível/regressão até R8.1 ligar tudo de verdade" que a frente vem
// mantendo desde R1 — mesmo esta etapa mexendo em código já validado
// de R5.1, o comportamento OBSERVÁVEL não muda enquanto
// `posicaoJogador` não for passado.
// FÓRMULA (calculada no vertex shader, por partícula, barata):
// `delta = aIndiceNoCaminho - uIndiceJogador`. Se `delta < 0`
// (partícula ATRÁS do jogador no caminho): fator de revelação vai de
// 0 (bem atrás, já "esquecida") a 1 (bem no jogador) suavemente via
// `smoothstep`, ao longo de uma janela de `uAlcanceTrasRastro`
// (fração do caminho) — isso É o "desaparece gradualmente atrás" do
// pedido. Se `delta >= 0` (partícula À FRENTE do jogador): fator de
// revelação é 1 até `uAlcanceFrenteRastro * 0.7`, depois cai
// suavemente até 0 em `uAlcanceFrenteRastro` — isso É o "revela só um
// trecho à frente" do pedido, com uma borda suave em vez de um corte
// abrupto (mais agradável visualmente, mesma filosofia de halo suave
// via `smoothstep` já usada em toda a frente desde R3.1/R4.1).
// `uAlcanceFrenteRastro`/`uAlcanceTrasRastro` são UNIFORMS (não
// constantes fixas no GLSL) pela MESMA razão já documentada em R5.1
// pra `uVelocidadeOnda`/`uLarguraOnda`/`uForcaOnda`: permitem ajuste
// futuro (ex.: janela mais larga perto do fim do caminho) sem
// recompilar o shader.
// O QUE NÃO MUDA: a geometria continua com TODAS as partículas do
// caminho sempre alocadas (nenhuma é removida/recriada) — só a
// OPACIDADE/BRILHO de cada uma varia por frame conforme a posição do
// jogador. Isso mantém a estrutura de "objeto único, nunca
// recriado/destruído" de R3.1 intacta; e deixa o LIMITE de partículas
// simultâneas (performance) inteiramente pra R7.2, que é um problema
// diferente (quantidade total de partículas na geometria, não
// visibilidade de uma partícula já existente).
// =====================================================================
const ALCANCE_FRENTE_RASTRO_MISSAO = 0.35; // fração do caminho (0..1) visível À FRENTE do jogador — valor inicial do uniform uAlcanceFrenteRastro
const ALCANCE_TRAS_RASTRO_MISSAO = 0.12; // fração do caminho (0..1) ao longo da qual o trecho já percorrido desaparece gradualmente ATRÁS do jogador — valor inicial do uniform uAlcanceTrasRastro
// =====================================================================
// frente R7 "Trecho Visível Dinâmico"). Objetivo: limite de partículas
// simultâneas por performance (seção 16/17 do pedido original). Decisão
// do Rogério: as DUAS abordagens que o controle de etapas deixava em
// aberto, juntas — são problemas diferentes e complementares, não
// alternativos:
// (1) CONTAGEM TOTAL alocada na geometria — caminhos muito longos
//     (gerados por R2, grade densa) podiam alocar 1 partícula por PONTO
//     do grafo, sem teto. `obterCaminhoDecimadoParaRastro()` (nova,
//     pura) amostra o caminho uniformemente por ÍNDICE até no máximo
//     `MAX_PARTICULAS_RASTRO_MISSAO`, chamada dentro de
//     `reconstruirGeometriaRastroMissao()` — só afeta QUANTAS partículas
//     viram geometria/GPU; o caminho REAL
//     (`SistemaRastroMissao.caminho`, não-decimado) continua sendo o
//     usado por `obterIndiceMaisProximoNoCaminho()` (R7.1) pra saber
//     onde o jogador está, então a precisão dessa parte não piora.
// (2) CUSTO DE DESENHO das partículas já reveladas por R7.1 — antes,
//     TODAS as partículas alocadas passavam pelo vertex shader todo
//     frame, mesmo as com `fatorRevelacao=0` (só ficavam invisíveis, não
//     baratas). REAPROVEITANDO os mesmos uniforms/janelas de R7.1
//     (`uAlcanceFrenteRastro`/`uAlcanceTrasRastro`), a nova função
//     `atualizarLimiteDesenhoRastroMissao()` calcula o intervalo
//     CONTÍGUO de índices (as partículas na geometria estão ordenadas
//     pela mesma fração 0..1 de `aIndiceNoCaminho`) que cai dentro da
//     janela visível e usa `BufferGeometry.setDrawRange()` pra a GPU
//     nem processar o resto — resultado visual idêntico a R7.1 (a borda
//     do corte coincide exatamente com onde o brilho já chegava a 0),
//     só mais barato. Chamada de dentro de
//     `atualizarUniformesRastroMissao()`, no mesmo `if(posicaoJogador)`
//     que já calcula `uIndiceJogador` — nenhuma chamada nova precisa ser
//     plugada no loop além da que R8.1 já vai fazer.
// O QUE NÃO MUDA: nenhuma partícula é removida/recriada por frame (só
// `setDrawRange`, que é barato — não realoca buffer); sem posição de
// jogador conhecida (sentinela -1, mesmo estado de sempre até R8.1),
// desenha tudo, comportamento idêntico a R5.1/R6/R7.1, sem regressão.
// =====================================================================
const MAX_PARTICULAS_RASTRO_MISSAO = 300; // teto de partículas alocadas na geometria do rastro, independente do tamanho real do caminho calculado por R2
// NOVA (R7.2): reduz um caminho grande a no máximo `maxPontos`, mantendo
// sempre origem e destino, por amostragem UNIFORME nos ÍNDICES do
// caminho original (não por distância acumulada) — mesma filosofia de
// simplicidade já assumida por `obterIndiceMaisProximoNoCaminho()`
// (R7.1): o caminho já é denso o bastante (grade calculada em R2) pra
// que amostragem por índice seja uma aproximação boa da posição real,
// sem precisar de decimação por distância (mais precisa, desnecessária
// aqui). Função PURA (sem THREE), testável isoladamente em Node. Se
// `caminho.length` já for <= `maxPontos` (o caso comum — a maioria das
// missões do jogo tem caminhos curtos), devolve o PRÓPRIO array sem
// cópia, zero overhead. Nunca lança exceção (regra 0): caminho vazio ou
// `maxPontos` inválido voltam como o caminho original, sem decimar.
function obterCaminhoDecimadoParaRastro(caminho, maxPontos){
  if(!caminho || caminho.length === 0) return caminho;
  if(!Number.isFinite(maxPontos) || maxPontos < 2 || caminho.length <= maxPontos) return caminho;
  const resultado = new Array(maxPontos);
  const denom = maxPontos - 1;
  for(let i=0;i<maxPontos;i++){
    const indiceOriginal = Math.round(i * (caminho.length - 1) / denom);
    resultado[i] = caminho[indiceOriginal];
  }
  return resultado;
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const CATALOGO_RECEITAS = [
  {
    id: 'pocao_cura_menor', nome: 'Poção de Cura Menor', icone: '🧪',
    descricao: 'Restaura 20 HP ao usar.',
    ingredientes: [ { id:'madeira', qtd:2 }, { id:'pedra', qtd:1 } ]
  },
  {
    id: 'pocao_cura_maior', nome: 'Poção de Cura Maior', icone: '🧪✨',
    descricao: 'Restaura 50 HP ao usar.',
    ingredientes: [ { id:'madeira', qtd:4 }, { id:'pedra', qtd:3 }, { id:'flor', qtd:2 } ]
  },
  {
    id: 'amuleto_protecao', nome: 'Amuleto de Proteção', icone: '🧿',
    descricao: 'Reduz o dano recebido pela metade por 30 segundos ao usar.',
    ingredientes: [ { id:'pedra', qtd:5 }, { id:'flor', qtd:3 } ]
  },
  // ATUALIZADO (v279, pedido do usuário: "onde está o barco? ele deve ser
  // navegável"): "Barco Simples", só madeira (é uma jangada simples, sem
  // pedra/flor). Antes (v278) ativava um buff invisível de 90s; agora
  // CHAMA o barco físico do jogo pra perto do avatar (ver chamarBarco(),
  // seção BARCO perto do Exocraft) — o barco fica no mundo pra sempre,
  // pode ser reutilizado quantas vezes quiser sem gastar o item de novo,
  // desde que o jogador consiga chegar até ele a pé.
  {
    id: 'barco', nome: 'Barco Simples', icone: '⛵',
    descricao: 'Chama o barco do jogo pra perto de você (precisa estar perto de água). Depois é só pressionar E pra embarcar e navegar de verdade.',
    ingredientes: [ { id:'madeira', qtd:10 } ]
  },
  // NOVO (Item 7 — Fabricação de Arma Anti-Dragão, v190): diferente das 3
  // receitas acima (consumíveis empilháveis, ver ITENS_CONSUMIVEIS), esta
  // é `unico:true` — só pode ser fabricada uma vez por save (o resultado
  // não é uma pilha no inventário, é uma posse permanente com durabilidade
  // e tier próprios, ver fabricarArmaAntiDragao). `requerManual:true` é um
  // campo NOVO no formato da receita, checado em fabricarItem() antes de
  // permitir a fabricação — só existe esta receita com essa exigência por
  // enquanto, mas o campo foi desenhado genérico para futuras receitas
  // que também dependam do Manual Secreto.
  {
    id: 'arma_anti_dragao', nome: 'Lança Anti-Dragão', icone: '🔱',
    descricao: 'A única arma capaz de ferir os dragões da montanha e afugentá-los. Requer o Manual Secreto.',
    ingredientes: [ { id:'madeira', qtd:6 }, { id:'pedra', qtd:6 }, { id:'flor', qtd:4 } ],
    requerManual: true, unico: true
  },
  // NOVO (Etapa 6 — Receitas do Verme da Areia, v239): as 5 receitas que
  // consomem o loot do Verme da Areia (LOOT_VERME_AREIA, ver bloco
  // SandwormSystem). Pendência deixada aberta no CHECKPOINT-v238 —
  // decisão de design tomada agora. Todas seguem o MESMO formato/sistema
  // de receitas já existente (nenhum campo novo em `unico`/`requerManual`
  // foi necessário); a fabricação em si e o efeito 'escudo_temporario'
  // reaproveitam funções já existentes (generalizadas com um parâmetro
  // opcional `valorReducao`, ver ativarEscudoTemporario), e dois efeitos
  // NOVOS foram acrescentados a `consumirItemInventario` (ver logo
  // abaixo): 'buff_ataque_temporario' e 'xp_bonus' — ambos aditivos,
  // nenhum efeito existente foi alterado em comportamento.
  {
    id: 'pocao_folego_deserto', nome: 'Poção de Fôlego do Deserto', icone: '🧪🏜️',
    descricao: 'Restaura 35 HP ao usar.',
    ingredientes: [ { id:'essencia_deserto', qtd:2 }, { id:'areia_viva', qtd:1 } ]
  },
  {
    id: 'escudo_escamas_verme', nome: 'Escudo de Escamas do Verme', icone: '🛡️🪨',
    descricao: 'Reduz o dano recebido pela metade por 45 segundos ao usar.',
    ingredientes: [ { id:'escama_rochosa', qtd:3 }, { id:'pedra', qtd:2 } ]
  },
  {
    id: 'colar_presas_verme', nome: 'Colar de Presas do Verme', icone: '🦷📿',
    descricao: 'Aumenta o dano de ataque em 25% por 40 segundos ao usar.',
    ingredientes: [ { id:'dente_verme', qtd:3 }, { id:'essencia_deserto', qtd:1 } ]
  },
  {
    id: 'amuleto_nucleo_sismico', nome: 'Amuleto do Núcleo Sísmico', icone: '💠🧿',
    descricao: 'Reduz o dano recebido em 65% por 60 segundos ao usar. Requer o raro Núcleo Sísmico.',
    ingredientes: [ { id:'nucleo_sismico', qtd:1 }, { id:'escama_rochosa', qtd:2 }, { id:'dente_verme', qtd:2 } ]
  },
  {
    id: 'ampulheta_areia_viva', nome: 'Ampulheta de Areia Viva', icone: '⏳✨',
    descricao: 'Concede 40 pontos de XP instantâneos ao usar.',
    ingredientes: [ { id:'areia_viva', qtd:2 }, { id:'dente_verme', qtd:1 } ]
  },
  // NOVO (Fase 20.1 — Sistema de Runas de Proteção, Roadmap 2.0 item 19):
  // craftável na Fabricação com o MESMO formato exato das receitas acima
  // (nenhum campo novo). Ingredientes mais caros que o Amuleto de Proteção
  // (é um efeito de área no mundo, não um buff só do jogador) — palpite de
  // calibração, sem pedido de número específico do usuário. Também pode
  // ser encontrada em baús (ver recompensaBau4L, pool 'epico') — a 2ª das
  // 3 formas de obtenção pedidas no roadmap ("craft por combinação... achado
  // no terreno procedural"); "presente de índio" foi deixado de fora desta
  // entrega (ver CHECKPOINT-v373_438, decisão de escopo).
  {
    id: 'runa_protecao', nome: 'Runa de Proteção', icone: '🛡️🔷',
    descricao: 'Ao usar, cria uma área protegida no chão à sua frente: malignos evitam entrar nela por um tempo.',
    ingredientes: [ { id:'pedra', qtd:6 }, { id:'flor', qtd:4 }, { id:'madeira', qtd:3 } ]
  },
  // Galeria). `rendimento` é um campo NOVO e opcional do formato de receita:
  // quantas unidades 1 fabricação entrega (ausente = 1, comportamento antigo
  // idêntico). Ver bloco "TOCHA FABRICÁVEL" perto de alternarTocha().
  {
    id: 'tocha', nome: 'Tocha', icone: '🔥',
    descricao: 'Rende 2 tochas. Cada uma ilumina o caminho por cerca de 2 minutos e queima inimigos. Equipe pela hotbar ou pela mochila (L acende/apaga).',
    ingredientes: [ { id:'madeira', qtd:2 }, { id:'pedra', qtd:1 } ],
    rendimento: 2
  }
];
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const TUTORIAL_PAGINAS_DESKTOP = [
  { icone:'🎮', titulo:'Bem-vindo(a) ao Hub!', texto:'Use WASD para andar, Espaço para pular, Shift para correr e Q para agachar.' },
  { icone:'🖱️', titulo:'Câmera e Interação', texto:'Mova o mouse para olhar ao redor. C trava/destrava a câmera livre. E interage com portas, NPCs e permite domar animais.' },
  { icone:'🪵', titulo:'Coleta de Recursos', texto:'Toque em troncos, pedras e flores pelo mundo para coletar madeira 🪵, pedra 🪨 e flor 🌸. Elas vão para sua Mochila 🎒 — pressione J (ou toque no ícone no canto da tela) para ver e usar os itens, e evoluir a capacidade dela.' },
  { icone:'🛠️', titulo:'Fabricação', texto:'Pressione K para abrir a Fabricação. Combine os recursos coletados para criar Poções de Cura e o Amuleto de Proteção.' },
  { icone:'⚔️', titulo:'Combate', texto:'G ataca com a ferramenta/arma equipada, X esquiva com um rolamento e segurar Z bloqueia ataques recebidos.' },
  { icone:'📈', titulo:'Progressão', texto:'Pressione T para abrir Nível, Atributos e Talentos. Ganhe experiência explorando, lutando e completando missões.' },
  { icone:'🐴', titulo:'Montarias', texto:'Domestique animais com E e pressione B para montar ou desmontar. Uma montaria te deixa mais rápido pelo hub.' },
  { icone:'🧭', titulo:'Viagem Rápida', texto:'Pressione R para abrir o mapa de Viagem Rápida e teleportar entre marcos que você já descobriu.' },
  { icone:'📅', titulo:'Missões Diárias', texto:'Pressione H para ver suas Missões Diárias e ganhar moedas/diamantes. Entre todo dia para receber o bônus de login.' },
  { icone:'🏗️', titulo:'Construção', texto:'Compre construções na Galeria e use o Modo Construção para posicioná-las no hub. O Modo Edição permite mover o que já foi construído.' },
  { icone:'🌀', titulo:'Portais BNCC', texto:'Explore os portais de Pensamento Computacional, Mundo Digital e Cultura Digital para aprender e completar missões temáticas.' },
  { icone:'🏆', titulo:'Conquistas', texto:'Pressione U para ver suas Conquistas: metas como fabricar itens, acertar quizzes, derrotar chefes e explorar o mapa, cada uma com uma recompensa em forma de reconhecimento.' },
  { icone:'✅', titulo:'Pronto para começar!', texto:'Reabra este guia quando quiser pelo botão 📖 no canto direito da tela, ou pela tecla I. Bom jogo!' }
];
const TUTORIAL_PAGINAS_MOBILE = [
  { icone:'🎮', titulo:'Bem-vindo(a) ao Hub!', texto:'Use o joystick no canto esquerdo da tela para andar. Toque no botão 🤸 Pular para pular.' },
  { icone:'👆', titulo:'Câmera e Interação', texto:'Arraste o dedo na tela para olhar ao redor. Quando aparecer o botão de interação ao lado dos botões de ação, toque nele: ele muda conforme o que está perto (Conversar, Abrir, Coletar, Entrar, Sair ou Interagir).' },
  { icone:'🪵', titulo:'Coleta de Recursos', texto:'Encoste em troncos, pedras e flores pelo mundo para coletar madeira 🪵, pedra 🪨 e flor 🌸. Elas vão para sua Mochila — toque no ícone 🎒 no canto da tela para ver e usar os itens, e evoluir a capacidade dela.' },
  { icone:'⛏️', titulo:'Ferramentas', texto:'Conforme a ferramenta equipada, os botões ⛏️ Cavar, 🪓 Cortar, 🔨 Demolir ou 🔥 Acender aparecem no canto da tela. O botão ⚔️ Atacar ataca com a arma equipada.' },
  { icone:'🛠️', titulo:'Fabricação', texto:'Toque no ícone 🛠️ no canto esquerdo da tela para abrir a Fabricação. Combine os recursos coletados para criar Poções de Cura e o Amuleto de Proteção.' },
  { icone:'🌟', titulo:'Progressão', texto:'Toque no ícone 🌟 no canto da tela para ver Nível, Atributos e Talentos. Ganhe experiência explorando, lutando e completando missões.' },
  { icone:'🐴', titulo:'Montarias', texto:'Domestique animais tocando no botão de interação (✋) perto deles. Toque no ícone 🐴 no canto esquerdo da tela para montar ou desmontar. Uma montaria te deixa mais rápido pelo hub.' },
  { icone:'🧭', titulo:'Viagem Rápida', texto:'Toque no ícone 🧭 no canto esquerdo da tela para teleportar entre marcos que você já descobriu.' },
  { icone:'📅', titulo:'Missões Diárias', texto:'Toque no ícone 📅 no canto esquerdo da tela para ver suas Missões Diárias e ganhar moedas/diamantes. Entre todo dia para receber o bônus de login.' },
  { icone:'🏗️', titulo:'Construção', texto:'Compre construções na Galeria (ícone 🖼) e use o Modo Construção para posicioná-las no hub.' },
  { icone:'🌀', titulo:'Portais BNCC', texto:'Explore os portais de Pensamento Computacional, Mundo Digital e Cultura Digital para aprender e completar missões temáticas.' },
  { icone:'🏆', titulo:'Conquistas', texto:'Toque no ícone 🏆 no canto direito da tela para ver suas Conquistas: metas como fabricar itens, acertar quizzes, derrotar chefes e explorar o mapa, cada uma com uma recompensa em forma de reconhecimento.' },
  { icone:'✅', titulo:'Pronto para começar!', texto:'Reabra este guia quando quiser tocando no ícone 📖 no canto direito da tela. Bom jogo!' }
];
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
const DEFINICAO_MISSOES = [
  { id:'logica_visitar', zonaId:'logica', tipo:'visitar', meta:1, titulo:'Descubra as Ruínas da Lógica', descricao:'Entre pela primeira vez no portal de Pensamento Computacional.', recompensa:{ moeda:'moeda', valor:40 } },
  { id:'logica_explorar', zonaId:'logica', tipo:'explorar', meta:6, titulo:'Mapeie os arredores', descricao:'Explore o terreno ao redor do portal das Ruínas da Lógica.', recompensa:{ moeda:'moeda', valor:30 } },
  { id:'logica_construir', zonaId:'logica', tipo:'colocar', categoriaAlvo:'construcoes', meta:1, titulo:'Erga uma estrutura lógica', descricao:'Posicione 1 construção no hub, como quem monta um algoritmo passo a passo.', recompensa:{ moeda:'diamante', valor:150 } },
  { id:'digital_visitar', zonaId:'digital', tipo:'visitar', meta:1, titulo:'Descubra a Fábrica Digital', descricao:'Entre pela primeira vez no portal de Mundo Digital.', recompensa:{ moeda:'moeda', valor:40 } },
  { id:'digital_explorar', zonaId:'digital', tipo:'explorar', meta:6, titulo:'Mapeie os arredores', descricao:'Explore o terreno ao redor do portal da Fábrica Digital.', recompensa:{ moeda:'moeda', valor:30 } },
  { id:'digital_nft', zonaId:'digital', tipo:'comprar', categoriaAlvo:'nfts', meta:1, titulo:'Adote um companheiro digital', descricao:'Adquira um NPC companheiro na Galeria para habitar o hub com você.', recompensa:{ moeda:'diamante', valor:150 } },
  { id:'cultura_visitar', zonaId:'cultura', tipo:'visitar', meta:1, titulo:'Descubra o Distrito das Fontes', descricao:'Entre pela primeira vez no portal de Cultura Digital.', recompensa:{ moeda:'moeda', valor:40 } },
  { id:'cultura_explorar', zonaId:'cultura', tipo:'explorar', meta:6, titulo:'Mapeie os arredores', descricao:'Explore o terreno ao redor do portal do Distrito das Fontes.', recompensa:{ moeda:'moeda', valor:30 } },
  { id:'cultura_personalizar', zonaId:'cultura', tipo:'comprar', categoriaAlvo:'personalizacao', meta:1, titulo:'Expresse sua identidade', descricao:'Compre um item de personalização do avatar na Galeria.', recompensa:{ moeda:'moeda', valor:35 } },
  { id:'mercado_visitar', zonaId:'mercado', tipo:'visitar', meta:1, titulo:'Descubra a Bolsa do Arquipélago', descricao:'Entre pela primeira vez no portal de Educação Financeira.', recompensa:{ moeda:'moeda', valor:40 } },
  { id:'mercado_explorar', zonaId:'mercado', tipo:'explorar', meta:6, titulo:'Mapeie os arredores', descricao:'Explore o terreno ao redor do portal da Bolsa do Arquipélago.', recompensa:{ moeda:'moeda', valor:30 } },
  { id:'mercado_investir', zonaId:'mercado', tipo:'comprar_qualquer', meta:2, titulo:'Pratique decisões financeiras', descricao:'Realize 2 compras na Galeria pagando com moedas 🪙, pesando custo e benefício.', recompensa:{ moeda:'diamante', valor:200 } },
  { id:'derrotar_sussurrador', zonaId:'digital', tipo:'derrotar', subtipoAlvo:'sussurrador', meta:1, titulo:'Cale o Sussurrador', descricao:'Derrote um Sussurrador (Fake News) usando uma arma.', recompensa:{ moeda:'moeda', valor:50 } },
  { id:'derrotar_verme', zonaId:'logica', tipo:'derrotar', subtipoAlvo:'verme', meta:1, titulo:'Elimine o Verme de Dados', descricao:'Derrote um Verme de Dados (Malware) com sua arma.', recompensa:{ moeda:'moeda', valor:60 } },
  { id:'derrotar_sombra', zonaId:'cultura', tipo:'derrotar', subtipoAlvo:'sombra', meta:1, titulo:'Desfaça a Sombra-Isca', descricao:'Derrote uma Sombra-Isca (Phishing) e proteja seus dados.', recompensa:{ moeda:'diamante', valor:200 } },
  { id:'derrotar_enxame', zonaId:'mercado', tipo:'derrotar', subtipoAlvo:'enxame', meta:1, titulo:'Dissipe o Enxame', descricao:'Derrote um Enxame Spam-bot com uma arma de área.', recompensa:{ moeda:'diamante', valor:250 } }
];
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
function getDefaultConfigAvatarDynamics(){
  return {
    schemaVersion: 1,
    ativo: true,
    unidadeAngular: 'graus',
    locomocao: {
      // [ALTERADO — Etapa 2/10, plano "Editor de Dinâmica/Física/Rig",
      // existentes no jogo (VELOCIDADE_AVATAR=5.5, MULTIPLICADOR_CORRIDA=1.7,
      // MULTIPLICADOR_VELOCIDADE_AGACHADO=0.5, MULTIPLICADOR_ESQUIVA=3.0,
      // velocidade de rotação=10 — antes um literal repetido em 2 lugares,
      // ver obterVelocidadeRotacaoAvatar()). getActiveConfig() faz merge
      // contra este padrão, então perfis salvos antes desta etapa (com
      // locomocao:{}) caem automaticamente nestes valores.
      caminhada: { velocidade: 5.5 },
      corrida: { multiplicador: 1.7 },
      agachamento: { multiplicador: 0.5 },
      // [NOVO — Fase 1.8 Crawl] Valor padrão independente, mas com fallback
      // defensivo para perfis antigos que ainda não possuem este campo.
      rastejamento: { multiplicador: 0.34 },
      esquiva: { multiplicador: 3.0 },
      // [ALTERADO — Fase 1, sub-etapa 2b.1 (prompt "PROMPT-IMPLANTACAO-HUB",
      // pós Super Auditoria / Etapa 2B — física do personagem), 4-9-26]
      // placeholder `{}` (Etapa 2/10) ganha os 2 campos reais: `ganho`
      // (força do lerp de aceleração/frenagem no chão, mesmo espírito de
      // `voo.aceleracao`) e `arrasto` (decaimento da velocidade residual
      // sem input, mesmo espírito de `voo.arrasto`) — achado principal da
      // Etapa 2B da Super Auditoria: o jogo já usa esse padrão de LERP no
      // voo, mas o chão ainda move o avatar de forma instantânea
      // (`novoX = pos.x + dir.x*velocidade*delta`, sem inércia nenhuma);
      // aqui é só o SCHEMA+GETTER (valores ainda não consultados por
      // `atualizarAvatar()` — zero mudança de comportamento nesta
      // sub-etapa, mesmo adiamento já usado em 1a.1/Etapa 4.1/Etapa 5.1).
      // Valores calibrados pra, quando ligados (2b.2), ficarem quase
      // imperceptíveis por padrão (resposta bem mais rápida que o voo,
      // já que andar no chão precisa continuar "grudado" ao input) — não
      // são extração de magic number existente, já que o chão nunca teve
      // aceleração antes.
      aceleracao: { ganho: 0.35, arrasto: 0.82 },
      rotacao: { velocidade: 10 },
      // [NOVO — Fase 1, sub-etapa 1d.1 (prompt "PROMPT-IMPLANTACAO-HUB",
      // item 1d "Terreno inclinado e física de objetos"), 4-9-26] Grupo
      // novo, mesmo espírito de fundação de `escalada` (1c.1a): campos
      // reais desde já, sem magic number pré-existente equivalente
      // (feature nova — o chão nunca inclinou visualmente o avatar antes).
      // `anguloMaxInclinacao` (rad) limita o quanto o corpo pode inclinar
      // em ladeiras muito íngremes (evita giro "de cabeça pra baixo" em
      // paredes quase verticais mal classificadas como terreno comum);
      // `distanciaAmostra` (metros) é o raio de amostragem à frente/atrás/
      // lados do avatar pra estimar a inclinação local; `velocidadeSuavizacao`
      // é a taxa do lerp (mesmo padrão `Math.min(1, delta*N)` já usado por
      // `rotation.x`/`rotation.z` em voo/nado) — mais alta que a do voo
      // (6/4) porque o terreno muda rápido ao andar/correr.
      terreno: { anguloMaxInclinacao: 0.5, distanciaAmostra: 0.6, velocidadeSuavizacao: 8 }
    },
    // [ALTERADO — Etapa 3/10, plano "Editor de Dinâmica/Física/Rig",
    // VELOCIDADE_INICIAL_PULO (impulsoInicial), GRAVIDADE_PULO=-22
    // (gravidade, guardada como MAGNITUDE positiva 22 na config — a UI
    // mostra "gravidade" como número positivo, o getter de runtime
    // devolve negativo), JANELA_COYOTE_TIME=0.12, JANELA_JUMP_BUFFER=0.15,
    // alturaVariavelPuloAtiva=true. `alturaMaxima` e `gravidadeSubida`/
    // `gravidadeDescida` separadas do prompt original NÃO existem como 2
    // valores distintos no código real (só 1 gravidade, ver
    // MULTIPLICADOR_GRAVIDADE_PULO_CURTO pro "short hop") — mantidos como
    // placeholder 0 por ora, decisão documentada, não forçados.
    // [ALTERADO — pedido do usuário, backlog de animação do avatar]
    // impulsoInicial 7.2→8.8 (altura do pulo +50%, ver comentário completo
    // perto de VELOCIDADE_INICIAL_PULO) — só o valor DEFAULT deste painel
    // mudou; o slider (min 2/max 15) já cobre 8.8 com folga, sem precisar
    // mexer nos limites.
    // (dobro da altura ORIGINAL, ver comentário completo perto de
    // VELOCIDADE_INICIAL_PULO) — só o valor DEFAULT deste painel mudou; o
    // slider (min 2/max 15) já cobre 10.2 com folga, sem precisar mexer
    // nos limites.
    // completo perto de VELOCIDADE_INICIAL_PULO) — só o valor DEFAULT
    // deste painel mudou; o slider (min 2/max 15) ainda cobre 14.4, mas
    // com pouca folga (0.6 até o teto) — próximo aumento pode exigir
    // subir o max do slider.
    // esclarecido: o TETO ATUAL do slider (15), sem subir o max. Zero
    // folga restante: qualquer novo pedido de aumento de altura vai
    // exigir subir max="15" do slider também.
    // dobro sobre a base ATUAL (15, já no teto). Slider subiu de max=15
    // para max=21.2 (só o necessário, confirmado com o Rogério, sem
    // folga extra) — novo valor 21.2 é de novo igual ao teto, zero folga
    // outra vez.
    // sobre a base ATUAL (21.2, já no teto). Slider subiu de max=21.2
    // para max=30 (só o necessário). Altura resultante (~20.45m parado)
    // é claramente fora de escala realista — ver alerta no checkpoint.
    salto: { impulsoInicial:30.0, gravidade:22, gravidadeSubida:0, gravidadeDescida:0, alturaMaxima:0, coyoteTime:0.12, jumpBuffer:0.15, alturaVariavel:true, controleNoAr:0, pouso:{} },
    // [ALTERADO — Etapa 4.1/10, plano "Editor de Dinâmica/Física/Rig",
    // VELOCIDADE_VOO=6.5 (velocidadeMaxima), LERP_ACELERACAO_VOO=0.05
    // (aceleracao), ARRASTO_VOO=0.98 (arrasto), ALTURA_MAX_VOO=26
    // (alturaMaxima — campo novo, não existia no placeholder da Etapa
    // 1). `banking`/`inclinacao`/`postura`/`transicoes`/`camera`
    // continuavam placeholder `{}` até a sub-etapa abaixo.
    // [ALTERADO — Fase 1, sub-etapa 1a.1 (prompt "PROMPT-IMPLANTACAO-HUB",
    // pós Super Auditoria), 4-9-26] os 5 campos que ficaram placeholder
    // vazio na Etapa 4.1 ganham valores reais, mapeados dos magic numbers
    // já existentes em `atualizarVoo()`/`animarMembrosAvatar()`/câmera
    // (nenhum valor novo inventado, só exposto como dado editável — ver
    // getters logo abaixo do schema pra referência de origem de cada um):
    //  - banking: ganho=0.12 e anguloMax=0.35 (rad) — clamp do banking em
    //    curva, hoje hardcoded em `alvoRolagem = clamp(-velocidadeAngular*0.12, -0.35, 0.35)`.
    //  - inclinacao: andando=0.35 e parado=0.20 (rad, magnitude — o sinal
    //    negativo do pitch pra frente é aplicado pelo getter, mesmo
    //    padrão já usado por `salto.gravidade`) — hoje hardcoded em
    //    `alvoInclinacao = (andando ? -0.35 : -0.20) * fatorPoseVoo`.
    //  - postura: duracaoSubida=0.35 e duracaoPouso=0.6 (segundos) — hoje
    //    as constantes DURACAO_SUBIDA_POSE_VOO/DURACAO_POUSO_POSE_VOO que
    //    controlam a velocidade do blend de `fatorPoseVoo`.
    //  - transicoes: velocidadeMergulho=12.35 (=VELOCIDADE_VOO*1.9, hoje
    //    VELOCIDADE_MERGULHO_VOO) e velocidadePousoSuave=3.2 (hoje
    //    VELOCIDADE_POUSO_SUAVE_VOO) — as 2 velocidades de descida usadas
    //    no swoop/mergulho e no pouso suave.
    //  - camera: referenciaFov=5.5 (=VELOCIDADE_AVATAR, hoje
    //    VELOCIDADE_REFERENCIA_FOV_VOO — velocidade de referência pro FOV
    //    dinâmico em voo) e velocidadeLinhasVento=14 (hoje
    //    VELOCIDADE_LINHAS_VENTO_VOO — velocidade visual do traço de
    //    vento, sem relação com velocidade real do avatar).
    // Espírito idêntico ao da própria Etapa 4.1: SÓ a camada de leitura
    // (schema + getter). Nenhum destes 5 getters é consultado ainda por
    // `atualizarVoo()`/`animarMembrosAvatar()`/câmera — a substituição das
    // constantes fixas pelos getters é sub-etapa futura (1a.2/1a.3),
    // mesmo adiamento já documentado que a 4.2 (ainda pendente) tem pros
    // 4 campos originais. Zero mudança visual/comportamental nesta
    // sub-etapa.
    // [ALTERADO — Fase 1, sub-etapa 1a.2 (prompt "PROMPT-IMPLANTACAO-HUB"),
    // 4-9-26] `postura` ganha 4 campos novos pra pose "braços como
    // ponteiro": `ganhoBracos`/`ganhoCabeca` (0..1, fração da diferença de
    // guinada não-virada que cada parte assume — braços mais, cabeça
    // menos) e `velocidadeBracos`/`velocidadeCabeca` (taxa de resposta do
    // lerp, cabeça mais lenta = atraso em cascata atrás dos braços).
    // Valores calibrados nesta sessão (sem constante fixa equivalente
    // pré-existente, ao contrário de duracaoSubida/duracaoPouso — feature
    // nova, não extração de magic number). `duracaoSubida`/`duracaoPouso`
    // (Etapa 4.1/1a.1) inalterados.
    voo: { velocidadeMaxima:6.5, aceleracao:0.05, arrasto:0.98, alturaMaxima:26, banking:{ ganho:0.12, anguloMax:0.35 }, inclinacao:{ andando:0.35, parado:0.20 }, postura:{ duracaoSubida:0.35, duracaoPouso:0.6, ganhoBracos:0.6, ganhoCabeca:0.3, velocidadeBracos:10, velocidadeCabeca:5 }, transicoes:{ velocidadeMergulho:12.35, velocidadePousoSuave:3.2 }, camera:{ referenciaFov:5.5, velocidadeLinhasVento:14, ganhoAntecipacao:0.35, velocidadeAntecipacao:4, anguloMaxAntecipacao:0.4 } },
    // [NOVO — Fase 1, sub-etapa 1c.1a (prompt "PROMPT-IMPLANTACAO-HUB",
    // item 1c "Escalada"), 4-9-26] Grupo novo — schema exatamente como
    // pedido no prompt (`escalada: { velocidade, resistenciaMax,
    // taxaRecuperacaoResistencia }`). Feature nova (sem magic number
    // pré-existente equivalente): `velocidade` é a velocidade vertical
    // subindo (bem mais lenta que andar, escalar deve parecer esforço),
    // `resistenciaMax` é o tempo em segundos que dá pra ficar agarrado
    // antes de soltar por exaustão (1c.2), `taxaRecuperacaoResistencia`
    // é a velocidade de recuperação da resistência quando NÃO escalando
    // (segundos de resistência recuperados por segundo parado/no chão).
    // Valores calibrados nesta sub-etapa, ainda sem nenhum ponto de
    // consumo real (ver getters logo abaixo e item 6 do checkpoint desta
    // entrega) — mesmo adiamento "fundação antes de comportamento" já
    // usado em 1a.1/2b.1 pra este mesmo roadmap.
    escalada: { velocidade: 2.2, resistenciaMax: 6, taxaRecuperacaoResistencia: 1.5 },
    // [ALTERADO — Etapa 5.1/10, plano "Editor de Dinâmica/Física/Rig",
    // ganha um objeto {x,y,z} em GRAUS (unidadeAngular já declarada acima
    // desde a Etapa 1, agora finalmente usada) — offset de rotação
    // aplicado por cima do rig, lido por obterRotacaoArticulacaoAvatar()
    // (ver getters logo abaixo) e consumido pela pose real 'personalizada'
    // (ver aplicarPoseIdleReal()). `raiz` fica como placeholder vazio, não
    // forçado: o pivô raiz do avatar (grupoAvatar) já é controlado pela
    // direção de movimento/câmera, girá-lo aqui teria efeito colateral
    // sobre orientação de jogo, decisão de escopo documentada, revisitar
    // se pedido no futuro. Ordem de entrega desta etapa (decisão do
    // usuário): braços primeiro (5.2), pernas (5.3), tronco/cabeça (5.4) —
    // o schema abaixo já contempla os 8 grupos de uma vez (dado é barato),
    // só os PAINÉIS de slider chegam aos poucos.
    articulacoes: {
      raiz: {},
      tronco: { x:0, y:0, z:0 },
      cabeca: { x:0, y:0, z:0 },
      bracos: {
        esquerdo: { ombro:{x:0,y:0,z:0}, cotovelo:{x:0,y:0,z:0}, pulso:{x:0,y:0,z:0} },
        direito:  { ombro:{x:0,y:0,z:0}, cotovelo:{x:0,y:0,z:0}, pulso:{x:0,y:0,z:0} }
      },
      pernas: {
        esquerdo: { quadril:{x:0,y:0,z:0}, joelho:{x:0,y:0,z:0}, tornozelo:{x:0,y:0,z:0} },
        direito:  { quadril:{x:0,y:0,z:0}, joelho:{x:0,y:0,z:0}, tornozelo:{x:0,y:0,z:0} }
      }
    },
    // [ALTERADO — Etapa 6.1/10, plano "Editor de Dinâmica/Física/Rig",
    // `alcance`/`dano`/`cooldown` = valores das constantes já existentes
    // (ALCANCE_SOCO=2.6, DANO_SOCO=1, COOLDOWN_SOCO=0.42) e `fases` = as 3
    // durações da animação real (DURACAO_RECUO_SOCO=0.08,
    // DURACAO_AVANCO_SOCO=0.09, DURACAO_RETORNO_SOCO=0.18), a mesma
    // máquina de estados já lida por `animarMembrosAvatar()`/
    // `estadoAnimSoco`. `articulacoes` (pose de braço específica por fase
    // do soco, diferente do offset estático da Etapa 5) e `janelas`
    // (janela de acerto/cancelamento/combo) ficam placeholder vazio por
    // ora — decisão documentada, mesmo padrão já usado em `salto`/`voo`
    // pros campos sem getter ainda (Etapas 3.1/4.1).
    // [ALTERADO — Etapa 6.5/10, plano "Editor de Dinâmica/Física/Rig",
    // 3 poses-chave (guarda/armado/impacto) que a animação real do soco
    // já interpolava com valores fixos (ver obterPoseSocoAvatar() e o
    // comentário lá) — exatamente os mesmos números de antes, agora
    // editáveis. `janelas` (janela de acerto/cancelamento/combo)
    // continua placeholder vazio, decisão ainda não tomada.
    ataques: { soco: { alcance:2.6, dano:1, cooldown:0.42, fases:{ recuo:0.08, avanco:0.09, retorno:0.18 }, articulacoes:{ guarda:{ombro:-0.3,cotovelo:-1.35}, armado:{ombro:-0.55,cotovelo:-2.05}, impacto:{ombro:1.05,cotovelo:-0.08,pulso:-0.3} }, janelas:{} } },
    // [NOVO — Etapa 7.1/10, plano "Editor de Dinâmica/Física/Rig"] Grupo 6
    // (Curvas, atraso e blending) — fundação. Cada campo escolhe o NOME de
    // uma curva de easing (catálogo em BIBLIOTECA_EASING_AVATAR_DYNAMICS,
    // ver getters logo abaixo do schema) aplicada à interpolação daquele
    // estado. `soco` é o único com uso real hoje (progFase linear das 3
    // fases de estadoAnimSoco, Etapa 6) — os demais (`locomocao`/`salto`/
    // `voo`) ficam com o valor padrão 'linear' (comportamento idêntico ao
    // atual) até a 7.2 decidir, ponto a ponto, quais transições fazem
    // sentido curvar sem risco de regressão.
    // [ALTERADO — Etapa 7.4.1/10] `atraso` deixa de ser placeholder
    // vazio: ganha o campo real `socoRecovery` (segundos) — escopo
    // decidido pelo usuário: delay entre o FIM da animação do soco (fim
    // da fase 'retorno', estadoAnimSoco.ativo passando a false) e o
    // próximo estado (andar/correr/pular/idle) poder assumir a
    // prioridade da pose de braço em animarMembrosAvatar() — o padrão
    // "recovery frames"/"animation lock" de jogos de ação (Dark Souls/
    // God of War/Zelda/luta), dando peso ao golpe em vez do braço
    // "emendar" pra pose de andar de forma abrupta assim que o soco
    // termina. Default 0 preserva o comportamento ATUAL byte a byte (sem
    // recovery extra) — decisão conservadora, mesmo espírito de
    // `curvas.soco:'linear'` na 7.1. ZERO ponto de uso real ainda nesta
    // sub-etapa (só schema + getter logo abaixo) — a integração real
    // (7.4.2) é que de fato vai segurar a prioridade do braço por este
    // tempo.
    curvas: { soco:'linear', locomocao:'linear', salto:'linear', voo:'linear', atraso:{ socoRecovery:0 } },
    // [NOVO — Etapa 8.1/10, plano "Editor de Dinâmica/Física/Rig"] Grupo 7
    // (Preview em tempo real e overlays) — fundação. Campos booleanos
    // simples (mesmo espírito flat de `curvas`, não precisa de
    // mesclarObjetoProfundo()): cada um liga/desliga um overlay visual de
    // depuração dentro do Editor de Avatar — `wireframe` (malha do avatar
    // em arame), `eixos` (THREE.AxesHelper nos pivôs do rig), `vetorVelocidade`
    // (seta indicando direção/magnitude do movimento), `cameraExtra`
    // (câmera adicional fixa, ex. 3/4 ou topo), `fps` (contador dentro do
    // próprio editor, distinto do painel de performance F3 que já existe
    // fora do editor), `comparacaoPadrao` (mostra lado a lado a pose com a
    // config atual vs. os valores default). Todos `false` por padrão =
    // comportamento atual byte a byte (nenhum overlay visível sem ação do
    // usuário). ZERO ponto de uso real ainda nesta sub-etapa — mesmo
    // padrão "fundação primeiro, integração depois" de 7.1/6.1/5.1/4.1/3.1.
    preview: { wireframe:false, eixos:false, vetorVelocidade:false, cameraExtra:false, fps:false, comparacaoPadrao:false },
    estados: {},
    presets: {},
    metadados: { nome:'Padrão', criadoEm:null, atualizadoEm:null }
  };
}
function normalizarConfigAvatarDynamics(cfg){
  // [ALTERADO — Etapa 2/10] Merge de 2 NÍVEIS agora, não mais raso: cada
  // grupo (locomocao, salto, voo...) tem seus PRÓPRIOS campos mesclados
  // contra o padrão, então um perfil salvo com só `locomocao.caminhada`
  // preenchido não perde os defaults de `locomocao.rotacao` etc. Ainda
  // não é merge recursivo total (grupos com sub-objetos aninhados como
  // `bracos.esquerdo` continuam substituídos inteiros se presentes —
  // suficiente por enquanto, nenhum grupo ganhou 3º nível de campos reais
  // ainda; revisitar se/quando isso acontecer numa etapa futura).
  const padrao = getDefaultConfigAvatarDynamics();
  if(!cfg || typeof cfg !== 'object') return padrao;
  const normalizado = Object.assign({}, padrao, cfg);
  for(const chave of Object.keys(padrao)){
    const valorPadrao = padrao[chave], valorCfg = cfg[chave];
    if(valorPadrao && typeof valorPadrao === 'object' && !Array.isArray(valorPadrao) &&
       valorCfg && typeof valorCfg === 'object' && !Array.isArray(valorCfg)){
      normalizado[chave] = Object.assign({}, valorPadrao, valorCfg);
    }
  }
  normalizado.schemaVersion = padrao.schemaVersion; // nunca confia em schemaVersion importado
  // `articulacoes` ganhou 3-4 níveis de aninhamento (bracos.esquerdo.ombro.x
  // etc.) — o merge de 2 níveis acima NÃO é suficiente pra ela sozinha: um
  // save salvo ANTES desta etapa tem `articulacoes.bracos` no formato raso
  // `{esquerdo:{},direito:{}}` (placeholder da Etapa 1), e o merge de 2
  // níveis substituiria `bracos`/`pernas` INTEIROS por esse formato antigo,
  // apagando os defaults de ombro/cotovelo/pulso/quadril/joelho/tornozelo
  // que os novos getters esperam encontrar. Merge recursivo dedicado SÓ pra
  // este campo (locomocao/salto/voo continuam no merge de 2 níveis de
  // sempre, nenhum comportamento existente alterado).
  if(cfg && cfg.articulacoes){
    normalizado.articulacoes = mesclarObjetoProfundo(padrao.articulacoes, cfg.articulacoes);
  }
  // `ataques.soco` tem 2 níveis de aninhamento (`fases.recuo/avanco/
  // retorno`) — mesmo problema que `articulacoes` teve na 5.1: o merge
  // raso de `ataques` acima substituiria `soco` INTEIRO se um save
  // salvasse só `dano`, por exemplo, apagando `alcance`/`cooldown`/`fases`.
  // Reaproveita `mesclarObjetoProfundo()` (já genérico, zero mudança
  // nela).
  if(cfg && cfg.ataques){
    normalizado.ataques = mesclarObjetoProfundo(padrao.ataques, cfg.ataques);
  }
  return normalizado;
}
// [NOVO — Etapa 5.1/10] Merge recursivo genérico (objeto por objeto, até
// qualquer profundidade) — usado só por normalizarConfigAvatarDynamics()
// acima pro campo `articulacoes`. Onde os dois lados têm um objeto não-array
// na mesma chave, desce um nível; senão, o valor de `cfg` vence se presente,
// senão fica o de `padrao`. Isolado como função própria (não inline) pra
// poder ser reaproveitado se outro grupo precisar do mesmo nível de
// aninhamento numa etapa futura.
function mesclarObjetoProfundo(padrao, cfg){
  if(!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return padrao;
  if(!padrao || typeof padrao !== 'object' || Array.isArray(padrao)) return cfg;
  const resultado = Object.assign({}, padrao);
  for(const chave of Object.keys(padrao)){
    const vP = padrao[chave];
    if(!(chave in cfg)) continue;
    const vC = cfg[chave];
    if(vP && typeof vP === 'object' && !Array.isArray(vP) && vC && typeof vC === 'object' && !Array.isArray(vC)){
      resultado[chave] = mesclarObjetoProfundo(vP, vC);
    } else {
      resultado[chave] = vC;
    }
  }
  return resultado;
}
//<<< FIM DO TRECHO ORIGINAL 11

export { HUB_TRIBO_GES_CFG, HUB_TRIBO_GES_EST, hubTriboGesPose, hubTriboGesMistura, hubTriboGesBase, hubTriboGesAplicar, HUB_SERP_CFG, HUB_SERP_FIXOS, HUB_SERP_ALTO, HUB_SERP_EST, _hsSub, _hsDot, _hsCruz, _hsNorm, _hsEase, _hsCR, hubSerpCurva, hubSerpQuadros, hubSerpRaio, hubSerpMontar, hubSerpPontos, hubSerpYaw, hubSerpPosicao, hubSerpFundir, HUB_SERP4_CFG, HUB_SERP4_EST, hubSerpMundo, hubSerpCirculos, hubSerpEmpurrar, hubSerpDistSeg, hubSerpAcertou, hubSerpDanoPontos, NARRATIVA_FRAGMENTOS, criarTransportePostalWebRTC, transportePostalSuportado, TransportePostal, criarConexaoMundoCompartilhado, COR_RASTRO_MISSAO, TAMANHO_MIN_RASTRO_MISSAO, TAMANHO_MAX_RASTRO_MISSAO, BRILHO_MIN_RASTRO_MISSAO, BRILHO_MAX_RASTRO_MISSAO, OPACIDADE_GERAL_RASTRO_MISSAO, FATOR_MINIMO_PULSACAO_RASTRO_MISSAO, VELOCIDADE_MIN_PULSACAO_RASTRO_MISSAO, VELOCIDADE_MAX_PULSACAO_RASTRO_MISSAO, VELOCIDADE_ONDA_RASTRO_MISSAO, LARGURA_ONDA_RASTRO_MISSAO, FORCA_ONDA_RASTRO_MISSAO, ALCANCE_FRENTE_RASTRO_MISSAO, ALCANCE_TRAS_RASTRO_MISSAO, MAX_PARTICULAS_RASTRO_MISSAO, obterCaminhoDecimadoParaRastro, CATALOGO_RECEITAS, TUTORIAL_PAGINAS_DESKTOP, TUTORIAL_PAGINAS_MOBILE, DEFINICAO_MISSOES, getDefaultConfigAvatarDynamics, normalizarConfigAvatarDynamics, mesclarObjetoProfundo };
concluir('lote-folha-05', __t0);
