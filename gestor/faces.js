/* GFaces: agrupa rostos de uma galeria, tudo no navegador do Matheus (face-api).
   Nao sai nenhum dado biometrico daqui: o que se guarda no banco e so "quais fotos tem essa pessoa"
   e a posicao do rosto na foto de capa. Os vetores do rosto ficam so na memoria e somem ao fechar. */
(function () {
  'use strict';
  const VER = '1.7.15';
  const cfg = { lib: '/gestor/vendor/face-api.js', models: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@' + VER + '/model/' };
  let ready = null;

  function configure(o) { Object.assign(cfg, o || {}); }

  function load() {
    if (ready) return ready;
    ready = (async () => {
      if (!window.faceapi) {
        await new Promise((ok, ko) => {
          const s = document.createElement('script');
          s.src = cfg.lib; s.onload = ok;
          s.onerror = () => ko(new Error('Nao carregou o reconhecimento de rostos'));
          document.head.appendChild(s);
        });
      }
      const f = window.faceapi;
      await Promise.all([f.nets.ssdMobilenetv1.loadFromUri(cfg.models), f.nets.faceLandmark68Net.loadFromUri(cfg.models), f.nets.faceRecognitionNet.loadFromUri(cfg.models)]);
      return f;
    })().catch(e => { ready = null; throw e; });
    return ready;
  }

  const clamp = v => Math.max(0, Math.min(1, v));

  // el = canvas ou img. Devolve rostos com caixa em fracoes (0 a 1) e vetor de 128 numeros.
  async function detect(el, opt) {
    const o = Object.assign({ minScore: 0.6, minSize: 0.045 }, opt || {});
    const f = await load();
    const W = el.width || el.naturalWidth, H = el.height || el.naturalHeight;
    const res = await f.detectAllFaces(el, new f.SsdMobilenetv1Options({ minConfidence: o.minScore })).withFaceLandmarks().withFaceDescriptors();
    return res.filter(r => r.detection.box.width / W >= o.minSize).map(r => {
      const b = r.detection.box;
      return { box: { x: clamp(b.x / W), y: clamp(b.y / H), w: Math.min(1, b.width / W), h: Math.min(1, b.height / H) }, score: r.detection.score, desc: r.descriptor };
    });
  }

  function dist(a, b) { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); }

  // faces: [{item, desc, ...}]. Agrupamento por media das distancias (average linkage, matriz atualizada na fusao).
  // Dois rostos da MESMA foto nunca viram a mesma pessoa: a distancia vira Infinity e isso se propaga nas fusoes.
  function cluster(faces, th) {
    th = th || 0.5;
    const n = faces.length; if (!n) return [];
    const D = new Float32Array(n * n);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const d = faces[i].item === faces[j].item ? Infinity : dist(faces[i].desc, faces[j].desc);
      D[i * n + j] = D[j * n + i] = d;
    }
    const alive = new Uint8Array(n).fill(1), size = new Float32Array(n).fill(1), mem = faces.map((_, i) => [i]);
    for (;;) {
      let bd = th, ba = -1, bb = -1;
      for (let a = 0; a < n; a++) { if (!alive[a]) continue; const row = a * n; for (let b = a + 1; b < n; b++) { if (!alive[b]) continue; const d = D[row + b]; if (d < bd) { bd = d; ba = a; bb = b; } } }
      if (ba < 0) break;
      const sa = size[ba], sb = size[bb];
      for (let c = 0; c < n; c++) {
        if (!alive[c] || c === ba || c === bb) continue;
        const x = D[ba * n + c], y = D[bb * n + c];
        const d = (x === Infinity || y === Infinity) ? Infinity : (sa * x + sb * y) / (sa + sb);
        D[ba * n + c] = D[c * n + ba] = d;
      }
      size[ba] = sa + sb; alive[bb] = 0; mem[ba].push(...mem[bb]);
    }
    const out = []; for (let i = 0; i < n; i++) if (alive[i]) out.push(mem[i]);
    return out;
  }

  // Transforma grupos em "pessoas": foto de capa (rosto maior e mais nitido), caixa e lista de fotos.
  function pessoas(faces, groups, max) {
    const out = groups.map(g => {
      const mem = g.map(i => faces[i]);
      const rep = mem.reduce((a, b) => (b.box.w * b.box.h * b.score > a.box.w * a.box.h * a.score ? b : a));
      return { rep_item: rep.item, rep_box: rep.box, itens: [...new Set(mem.map(x => x.item))], n: new Set(mem.map(x => x.item)).size, area: rep.box.w * rep.box.h };
    });
    out.sort((a, b) => b.n - a.n || b.area - a.area);
    return out.slice(0, max || 60).map(({ area, ...p }) => p);
  }

  window.GFaces = { configure, load, detect, dist, cluster, pessoas };
})();
