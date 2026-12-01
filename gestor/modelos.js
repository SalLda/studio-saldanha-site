/* Modelos de documentos do Gestão S.
   Para mudar o texto padrão ou criar um modelo novo, edite apenas este arquivo.
   Cada modelo tem: titulo, campos (formulário), padrao() (valores iniciais), presets (exemplos prontos) e render(d) (HTML do documento).
   Nada daqui é gravado no Supabase: o que se guarda por cliente é só o JSON dos campos (poucos KB). */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lines = t => String(t || '').split('\n').map(s => s.trim()).filter(Boolean);
  const cols = t => lines(t).map(l => l.split('|').map(s => s.trim()));
  const fmt = t => esc(t).replace(/\*(.+?)\*/g, '<i class="g">$1</i>');
  const brl = n => 'R$ ' + (Number(n) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const pad2 = n => String(n).padStart(2, '0'), dm = d => pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1), dmy = d => dm(d) + '/' + d.getFullYear(), addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const parseBr = t => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(t || '').trim()); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
  const hoje = () => { const m = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], d = new Date(); return m[d.getMonth()] + ' de ' + d.getFullYear(); };

  const brl2 = n => 'R$ ' + (Number(n) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /* Cartão em 5x com as taxas do Asaas repassadas ao cliente. Valores lidos no Asaas: 500 -> 513,20 e 900 -> 923,40.
     Outros valores usam uma estimativa (2,48% + R$ 0,49); para cravar, preencha o campo "Total no cartão". */
  const CARTAO5 = { 500: 513.2, 900: 923.4 };
  const num = t => { const x = Number(String(t == null ? '' : t).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(x) ? x : 0; };
  const cartao = (v, over) => { const o = num(over), tot = o > v ? o : (CARTAO5[v] || Math.ceil((v + 0.49) / (1 - 0.0248) * 100) / 100), p = Math.round(tot / 5 * 100) / 100; return { p, tot: Math.round(p * 5 * 100) / 100 }; };
  const payBtn = l => l ? `<a class="pay" href="${esc(l)}">Pagar online</a>` : '';

  function shell(titulo, head, css, pages) {
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><base href="${location.origin}/"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title>${head}<style>
*{box-sizing:border-box;margin:0;padding:0}html{background:#0d0d0d}body{font-family:'Space Grotesk',system-ui,sans-serif}
.bar{position:sticky;top:0;z-index:5;display:flex;gap:16px;align-items:center;padding:10px 16px;background:#000;color:#bbb;font:14px system-ui}
.bar button{font:600 14px system-ui;padding:8px 14px;border:0;border-radius:8px;background:#E7B64A;color:#111;cursor:pointer}
.pg{position:relative;width:1920px;height:1080px;margin:16px auto;overflow:hidden;transform-origin:top center}
@page{size:1920px 1080px;margin:0}
@media print{html{background:none}.bar{display:none}.pg{margin:0!important;break-after:page;zoom:1!important}}
${css}</style></head><body><div class="bar"><button onclick="print()">Salvar como PDF</button><span>${esc(titulo)}</span></div>${pages}
<script>function fit(){var s=Math.min(1,(innerWidth-24)/1920);document.querySelectorAll('.pg').forEach(function(p){p.style.zoom=s})}fit();addEventListener('resize',fit);addEventListener('beforeprint',function(){document.querySelectorAll('.pg').forEach(function(p){p.style.zoom=1})});addEventListener('afterprint',fit)</script></body></html>`;
  }

  /* ---------------------------------------------------------------- PROPOSTA (identidade do omatsaldanha.com) */
  const P_FONTS = `<style>
@font-face{font-family:'Fraunces';font-style:normal;font-weight:500;src:url('/assets/fonts/fraunces-latin-500-normal.woff2') format('woff2')}
@font-face{font-family:'Fraunces';font-style:normal;font-weight:600;src:url('/assets/fonts/fraunces-latin-600-normal.woff2') format('woff2')}
@font-face{font-family:'Fraunces';font-style:italic;font-weight:600;src:url('/assets/fonts/fraunces-latin-600-italic.woff2') format('woff2')}
@font-face{font-family:'Space Grotesk';font-weight:400;src:url('/assets/fonts/space-grotesk-latin-400-normal.woff2') format('woff2')}
@font-face{font-family:'Space Grotesk';font-weight:500;src:url('/assets/fonts/space-grotesk-latin-500-normal.woff2') format('woff2')}
@font-face{font-family:'Space Grotesk';font-weight:600;src:url('/assets/fonts/space-grotesk-latin-600-normal.woff2') format('woff2')}</style>`;
  const P_CSS = `
.pg{background:#1C1C1C;color:#EBE3D5;padding:128px 128px 160px}
.cover{background:radial-gradient(circle at 90% 8%,#40391B 0%,#1C1C1C 62%)}.closing{background:radial-gradient(circle at 10% 92%,#40391B 0%,#1C1C1C 62%)}
.eyebrow{font-size:24px;line-height:1.2;letter-spacing:4px;font-weight:500;color:#E7B64A;text-transform:uppercase}
.t{margin-top:20px;font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:72px;line-height:1.1;color:#EBE3D5}.t.md{font-size:64px}
.g{color:#E7B64A;font-style:italic;font-weight:600}
.lead{margin-top:32px;font-size:30px;line-height:1.45;color:#D8D0C0}
.foot{position:absolute;left:128px;bottom:64px;font-size:24px;color:#A39B8E}.num{position:absolute;right:128px;bottom:64px;font-size:24px;color:#A39B8E}
.cv-t{margin-top:96px;font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:160px;line-height:1}.cv-s{margin-top:32px;width:1100px;font-size:44px;line-height:1.25;color:#D8D0C0}
.cv-f{margin-top:56px;font-family:'Fraunces',Georgia,serif;font-style:italic;font-weight:600;font-size:72px;line-height:1.1;color:#E7B64A}
.cv-b{position:absolute;left:128px;right:128px;bottom:128px;display:flex;justify-content:space-between;align-items:flex-end;border-top:2px solid #46423A;padding-top:28px}
.lab{font-size:24px;letter-spacing:4px;color:#A39B8E}.who{margin-top:8px;font-family:'Fraunces',Georgia,serif;font-size:44px}.st{font-size:32px;font-weight:500;text-align:right}.sts{margin-top:8px;font-size:24px;color:#A39B8E;text-align:right}
.two{display:flex;gap:64px}.left{width:860px}
.q{margin-top:40px;padding-left:28px;border-left:4px solid #E7B64A}.q p{font-family:'Fraunces',Georgia,serif;font-style:italic;font-size:30px;line-height:1.4}.q small{display:block;margin-top:12px;font-size:24px;color:#A39B8E}
.egrid{display:flex;flex-wrap:wrap;gap:32px;margin-top:56px}.ec{width:533px;min-height:268px;background:#262420;border-radius:20px;padding:36px}
.en{font-family:'Fraunces',Georgia,serif;font-style:italic;font-size:32px;color:#E7B64A}.et{margin-top:8px;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:36px;line-height:1.2}.ed{margin-top:12px;font-size:24px;line-height:1.4;color:#A39B8E}
.big{position:absolute;right:128px;top:104px;text-align:right}.bn{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:168px;line-height:1;color:#E7B64A}.bl{margin-top:8px;font-size:24px;letter-spacing:4px;color:#A39B8E}
.tl{display:flex;gap:48px;margin-top:96px}.tc{width:380px;flex:none}.tr{display:flex;align-items:center}.ci{flex:none;width:80px;height:80px;border:3px solid #E7B64A;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:40px;color:#E7B64A}
.ln{flex:1;height:2px;margin-left:20px;background:#46423A}.tc:not(:last-child) .ln{margin-right:-48px}
.tt{margin-top:32px;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:40px;line-height:1.15}.td{margin-top:12px;font-size:26px;line-height:1.4;color:#A39B8E}.tw{margin-top:16px;font-size:24px;letter-spacing:3px;font-weight:500;color:#E7B64A}
.call{margin-top:40px;padding-left:28px;border-left:4px solid #E7B64A;font-size:26px;line-height:1.45;color:#D8D0C0}
.ptop{position:absolute;right:128px;top:104px;text-align:right}.pbig{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:200px;line-height:1;color:#E7B64A}.pbig.s{font-size:96px}.pbig.m{font-size:168px}.pbig.m::before{content:'5x ';font-size:96px;color:#EBE3D5}.psub{margin-top:12px;font-size:28px;color:#A39B8E}
.ocols{display:flex;gap:40px;margin-top:128px}.pc{width:812px;background:#262420;border:2px solid #46423A;border-radius:24px;padding:40px 44px}
.pcl{font-size:24px;letter-spacing:4px;color:#A39B8E}.pct{margin-top:12px;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:56px;line-height:1.15;margin-bottom:24px}
.pr{display:flex;justify-content:space-between;align-items:center;border-top:2px solid #46423A;padding:18px 0}.pr span{font-size:28px;color:#D8D0C0}.pr b{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:40px}
.pn{margin-top:40px;font-size:28px;line-height:1.45;color:#A39B8E}.pn b{color:#EBE3D5}
.snote{margin:12px 0 0 auto;width:520px;font-size:24px;line-height:1.4;color:#A39B8E}
.ob{display:flex;gap:64px;margin-top:40px}.ob .l{width:900px}.card{width:700px;background:#262420;border-radius:20px;padding:32px 36px}.card h3{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:36px;margin-bottom:16px}.card p{padding:16px 0;border-top:2px solid #46423A;font-size:28px;line-height:1.3}
.ref{margin-top:28px;font-size:24px;letter-spacing:3px;font-weight:500;color:#E7B64A}.rl{margin-top:8px;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:44px}.rl a{color:#E7B64A}.rd{margin-top:8px;font-size:24px;line-height:1.4;color:#A39B8E}
.ct{display:flex;align-items:baseline;gap:24px;width:900px;padding:18px 0;border-top:2px solid #46423A}.ct span{width:200px;font-size:24px;letter-spacing:4px;color:#A39B8E}.ct b{font-size:32px;font-weight:500}
.me{position:absolute;left:1312px;top:128px;width:480px;height:547px;object-fit:cover;border-radius:20px}.mn{position:absolute;left:1312px;top:700px;font-family:'Fraunces',Georgia,serif;font-size:44px}.mr{position:absolute;left:1312px;top:764px;width:480px;font-size:26px;line-height:1.4;color:#D8D0C0}
.ocols3{gap:32px}.ocols3 .pc{width:536px;padding:40px 36px}.ocols3 .pr{flex-direction:column;align-items:flex-start;gap:6px}
.pay{position:absolute;left:128px;top:292px;padding:14px 32px;border-radius:14px;background:#E7B64A;color:#1C1C1C;font-size:28px;font-weight:600;text-decoration:none}
.mos{position:absolute;left:128px;right:128px;top:340px;height:610px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:16px}
.mos img{width:100%;height:100%;min-height:0;object-fit:cover;border-radius:16px;display:block;background:#262420}.mos .a{grid-column:span 2;grid-row:span 2}.mos .b{grid-row:span 2}
.mos.n{grid-template-columns:repeat(var(--n),minmax(0,1fr));grid-template-rows:minmax(0,1fr)}
.ec.fx{display:flex;flex-direction:column;min-height:440px}.ec.fx .ep{margin-top:auto;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:56px;line-height:1;color:#E7B64A}.ec.fx .tg{font-size:24px;letter-spacing:4px;font-weight:500;color:#A39B8E}.ec.fx .et{margin-top:16px}
`;

  function pgFoot(d, n) { return `<p class="foot">Studio Saldanha · ${esc(d.tipo || 'Proposta')}</p><p class="num">${String(n).padStart(2, '0')}</p>`; }

  const pCover = d => `<section class="pg cover"><p class="eyebrow">Proposta · ${esc(d.data)}</p><h1 class="cv-t">${esc(d.tipo)}</h1><p class="cv-s">${esc(d.subtitulo)}</p>${d.frase ? `<p class="cv-f">${esc(d.frase)}</p>` : ''}<div class="cv-b"><div><p class="lab">PREPARADA PARA</p><p class="who">${esc(d.cliente)}</p></div><div><p class="st">Studio Saldanha</p><p class="sts">Matheus Saldanha<br>Pelotas, RS</p></div></div></section>`;
  const pClosing = (d, n) => `<section class="pg closing"><p class="eyebrow">Próximo passo</p><h2 class="t" style="font-size:128px;margin-top:48px">Vamos <i class="g">começar?</i></h2>${d.frase ? `<p class="cv-f" style="font-size:44px;margin-top:32px">${esc(d.frase)}</p>` : ''}<p class="lead" style="width:900px;margin-top:16px">${esc(d.fecho)}</p><div style="margin-top:56px"><div class="ct"><span>WHATSAPP</span><b>53 99166-2471</b></div><div class="ct"><span>E-MAIL</span><b>contato@omatsaldanha.com</b></div><div class="ct"><span>SITE</span><b>omatsaldanha.com</b></div></div><img class="me" src="/assets/matheus.webp" alt="Matheus Saldanha"><p class="mn">Matheus Saldanha</p><p class="mr">Designer com 5 anos de experiência, futuro Psicólogo, mais de 30 trabalhos realizados.</p>${pgFoot(d, n)}</section>`;

  function propostaRender(d) {
    let n = 1; const pages = [];
    pages.push(pCover(d));
    n++; pages.push(`<section class="pg"><div class="left"><p class="eyebrow">A proposta</p><h2 class="t md">${fmt(d.titulo)}</h2><p class="lead">${esc(d.intro)}</p>${d.citacao ? `<div class="q"><p>“${esc(d.citacao)}”</p><small>${esc(d.citacaoPor)}</small></div>` : ''}</div>${pgFoot(d, n)}</section>`);
    [[d.g1t, d.g1, d.g1e], [d.g2t, d.g2, d.g2e]].forEach(([t, it, ey]) => { const L = cols(it); if (!L.length) return; n++;
      pages.push(`<section class="pg"><p class="eyebrow">${esc(ey)}</p><h2 class="t">${fmt(t)}</h2><div class="egrid">${L.map(([a, b], i) => `<div class="ec"><p class="en">${String(i + 1).padStart(2, '0')}</p><p class="et">${esc(a)}</p><p class="ed">${esc(b || '')}</p></div>`).join('')}</div>${pgFoot(d, n)}</section>`); });
    const S = cols(d.passos); if (S.length) { n++; pages.push(`<section class="pg"><p class="eyebrow">Como funciona</p><h2 class="t">Do alinhamento à <i class="g">entrega.</i></h2><div class="big"><p class="bn">${esc(d.prazo)}</p><p class="bl">SEMANAS DE PRODUÇÃO</p></div><div class="tl">${S.map(([a, b, c], i) => `<div class="tc"><div class="tr"><p class="ci">${i + 1}</p><div class="ln"></div></div><p class="tt">${esc(a)}</p><p class="td">${esc(b || '')}</p><p class="tw">${esc(c || '')}</p></div>`).join('')}</div><p class="call">${esc(d.aviso)}</p>${pgFoot(d, n)}</section>`); }
    const v = Number(d.preco) || 0, meio = v / 2, cc = cartao(v, d.cartao);
    n++; pages.push(`<section class="pg"><p class="eyebrow">Investimento</p><h2 class="t">Valor <i class="g">fechado.</i></h2><div class="ptop"><p class="lab">${esc(d.tipo).toUpperCase()}</p><p class="pbig">${brl(v)}</p></div>${payBtn(d.linkPag)}<div class="ocols ocols3"><div class="pc"><p class="pcl">OPÇÃO 1</p><p class="pct">À vista</p><div class="pr"><span>Pagamento único, Pix ou boleto</span><b>${brl(v)}</b></div></div><div class="pc"><p class="pcl">OPÇÃO 2</p><p class="pct">50% + 50%</p><div class="pr"><span>Na entrada, para iniciar</span><b>${brl(meio)}</b></div><div class="pr"><span>Na entrega final</span><b>${brl(meio)}</b></div></div><div class="pc"><p class="pcl">OPÇÃO 3</p><p class="pct">No cartão</p><div class="pr"><span>Em 5x, taxas inclusas</span><b>5x ${brl2(cc.p)}</b></div><div class="pr"><span>Total no cartão</span><b>${brl2(cc.tot)}</b></div></div></div>${d.fora ? `<p class="pn"><b>Fora desta proposta:</b> ${esc(d.fora)}</p>` : ''}${pgFoot(d, n)}</section>`);
    const O = cols(d.opcionais); O.forEach(([nome, preco, desc, itens, link], i) => { n++; const IT = String(itens || '').split(';').map(s => s.trim()).filter(Boolean);
      pages.push(`<section class="pg"><p class="eyebrow">Opcional ${i + 1} de ${O.length}</p><h2 class="t">${esc(nome)}</h2><div class="ptop"><p class="pbig s">${esc(preco)}</p></div><p class="lead" style="width:1100px">${esc(desc || '')}</p><div class="ob"><div class="l">${link ? `<p class="ref">REFERÊNCIA</p><p class="rl"><a href="${esc(link)}">${esc(link.replace(/^https?:\/\//, ''))}</a></p><p class="rd">Clique para ver o exemplo.</p>` : ''}</div>${IT.length ? `<div class="card"><h3>O que está incluído</h3>${IT.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}</div>${pgFoot(d, n)}</section>`); });
    n++; pages.push(pClosing(d, n));
    return shell('Proposta · ' + d.cliente, P_FONTS, P_CSS, pages.join('\n'));
  }

  const P_CAMPOS = [
    ['cliente', 'Cliente', 'text'], ['tipo', 'Nome do pacote', 'text'], ['data', 'Data', 'text'], ['subtitulo', 'Subtítulo da capa', 'text'], ['frase', 'Frase da marca (opcional)', 'text'],
    ['titulo', 'Título da página 2 (use *destaque* para o trecho em dourado)', 'text'], ['intro', 'Apresentação', 'area', 3], ['citacao', 'Citação do cliente (opcional)', 'area', 2], ['citacaoPor', 'Quem disse', 'text'],
    ['g1e', 'Entregáveis 1: etiqueta', 'text'], ['g1t', 'Entregáveis 1: título', 'text'], ['g1', 'Entregáveis 1: uma linha por item, "Nome | descrição"', 'area', 7],
    ['g2e', 'Entregáveis 2: etiqueta (opcional)', 'text'], ['g2t', 'Entregáveis 2: título', 'text'], ['g2', 'Entregáveis 2: uma linha por item', 'area', 5],
    ['passos', 'Etapas: uma linha por etapa, "Título | descrição | SEMANA 1"', 'area', 5], ['prazo', 'Prazo (ex.: 2 a 3)', 'text'], ['aviso', 'Aviso do prazo', 'area', 2],
    ['preco', 'Valor à vista (R$)', 'text'], ['cartao', 'Total no cartão em 5x, com taxas do Asaas (vazio = calcula)', 'text'], ['linkPag', 'Link de pagamento (Asaas, opcional)', 'text'], ['fora', 'Fora da proposta', 'text'],
    ['opcionais', 'Opcionais: uma linha por opcional, "Nome | + R$ 400 | descrição | item; item; item | link"', 'area', 6], ['fecho', 'Frase final', 'text']
  ];
  const P_BASE = () => ({
    cliente: '', tipo: 'Fundação', data: hoje(), subtitulo: 'Identidade visual e presença no Instagram.', frase: '',
    titulo: 'A base da sua marca, *do logotipo ao Instagram.*', intro: 'Esta proposta cria a identidade visual da sua marca e a leva para o Instagram, para que tudo o que você publica tenha uma casa reconhecível.', citacao: '', citacaoPor: '',
    g1e: 'ENTREGÁVEIS DA ID VISUAL', g1t: 'O que você *recebe.*',
    g1: 'Pilares da marca | Voz, temas, influências e posicionamento, definidos em conversa com você.\nLogotipo e variações | Assinatura completa e reduzida, para o perfil e para outros usos.\nPaleta de cores | Cores definidas a partir dos pilares, com regras de uso.\nTipografia | Fontes de título e de leitura.\nApoio visual e moodboard | Texturas, grafismos e referências do clima da marca.\nManual de identidade | Um guia para usar a marca com consistência.',
    g2e: 'ENTREGÁVEIS DO INSTAGRAM', g2t: 'A marca no *Instagram*', g2: 'Publicações iniciais | 3 publicações de abertura, com a identidade aplicada.\nBio do Instagram | Texto de apresentação em poucas linhas, na sua voz.\nDestaques | Capas próprias para os destaques principais.\nModelos de carrossel e reel | Modelos editáveis para aplicar os seus conteúdos.',
    passos: 'Alinhamento | Conversa para entender você, o seu trabalho e o que quer publicar. | SEMANA 1\nIdentidade visual | Pilares, logotipo, paleta, tipografia, apoio visual e manual. | SEMANAS 1 E 2\nInstagram | Bio, destaques, publicações iniciais e modelos, já no novo visual. | SEMANAS 2 E 3\nAprovação e entrega | Você revisa e pede ajustes. Uma rodada de revisão está incluída. Depois recebe todos os arquivos organizados. | ATÉ A SEMANA 3',
    prazo: '2 a 3', aviso: 'O prazo começa a contar a partir do pagamento da entrada e do recebimento dos materiais.',
    preco: 900, cartao: '', linkPag: '', fora: 'produção mensal de conteúdo, edição de vídeos e tráfego pago. Site e sessão de fotos entram como opcionais.',
    opcionais: 'Site | + R$ 400 | Um site para reunir quem você é, seus trabalhos e um cadastro de contato. Domínio à parte, em média R$ 50 por ano, pago por você direto ao registrador. | Apresentação em poucas linhas; Trabalhos ou textos publicados; Contato e cadastro de newsletter | https://anasuy.com.br\nSessão de fotos | + R$ 300 | Retratos para o perfil, os destaques e o site, em linha com a identidade visual. | Retratos para perfil e destaques; Fotos para o site; Seleção e tratamento das melhores',
    fecho: 'Vamos dar à sua marca um lugar para chegar até as pessoas.'
  });
  const P_LETICIA = () => Object.assign(P_BASE(), {
    cliente: 'Letícia', frase: 'Escrever é transbordar.', subtitulo: 'Identidade visual e presença no Instagram, com a sua escrita em primeiro plano.',
    titulo: 'A base da sua marca de escritora, *da assinatura ao Instagram.*', intro: 'Esta proposta cria a identidade visual da sua página no Instagram e de você como escritora, para que contos, minicontos e crônicas tenham uma casa reconhecível.',
    citacao: 'Minha intenção é voltar a publicar meus textos, contos, minicontos, crônicas, e também convidar de vez em quando outras escritoras a publicarem.', citacaoPor: 'Letícia, sobre o que vem pela frente',
    g1: 'Pilares da marca | Voz, temas, influências culturais e posicionamento, definidos em conversa com você.\nAssinatura e variações | Seu nome como marca, completa e reduzida para o perfil.\nPaleta de cores | Cores definidas a partir dos pilares, com regras de uso.\nTipografia | Fontes de título e de leitura, para textos curtos e longos.\nApoio visual e moodboard | Texturas, grafismos e referências do clima dos textos.\nManual de identidade | Um guia para você e para as convidadas usarem a marca.',
    g2: 'Publicações iniciais | 3 publicações de abertura, com a identidade aplicada a textos seus.\nBio do Instagram | Texto de apresentação em poucas linhas, escrito com a sua voz.\nDestaques | 5 destaques com capas próprias: Sobre, Contos, Crônicas, Convidadas e Contato.\nModelos de carrossel e reel | Modelos editáveis para aplicar os seus textos.',
    passos: 'Alinhamento | Conversa sobre a sua escrita, as influências que te marcam e o que você quer publicar. | SEMANA 1\nIdentidade visual | Pilares, assinatura, paleta, tipografia, apoio visual e manual de identidade. | SEMANAS 1 E 2\nInstagram | Bio, destaques, publicações iniciais e modelos de carrossel e reel, já no novo visual. | SEMANAS 2 E 3\nAprovação e entrega | Você revisa e pede ajustes. Uma rodada de revisão está incluída. Depois recebe todos os arquivos organizados. | ATÉ A SEMANA 3',
    aviso: 'O prazo começa a contar a partir do pagamento da entrada e do recebimento dos materiais: alguns textos seus e as obras, autoras e músicas que te acompanham.',
    opcionais: 'Site | + R$ 400 | Um site para os seus textos e os de outras autoras, quase como uma revista. Domínio à parte, em média R$ 50 por ano, pago por você direto ao registrador. | Quem é você, em poucas linhas; Seus textos e os de convidadas; Livros e eventos; Cadastro de newsletter | https://anasuy.com.br\nSessão de fotos | + R$ 300 | Retratos para o perfil, os destaques e o site, no clima da sua escrita e em linha com a identidade visual. | Retratos para perfil e destaques; Fotos para o site; Seleção e tratamento das melhores',
    fecho: 'Vamos dar à sua escrita um lugar para chegar até as pessoas.'
  });

  /* ---------------------------------------------------------------- ONBOARDING (visual do PDF de onboarding) */
  const O_FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">`;
  const O_CSS = `body{font-family:'Poppins',system-ui,sans-serif}
.pg{background:#0A0A0F;color:#fff;padding:120px 128px 150px}.pg.lt{background:#F1EFE9;color:#14141A}
.cv{background:radial-gradient(circle at 80% 0%,#27479B 0%,#0A0A0F 55%),#0A0A0F}.fn{background:radial-gradient(circle at 50% 0%,#1B2E6B 0%,#0A0A0F 60%),#0A0A0F;text-align:center}
.ey{font-size:24px;font-weight:700;letter-spacing:6px;color:#5B7FFF;text-transform:uppercase}.lt .ey{color:#2C4FC8}
.h{margin-top:24px;font-size:80px;font-weight:700;line-height:1.08;letter-spacing:-1px}.h2{font-size:64px}
.sub{margin-top:28px;width:1200px;font-size:32px;line-height:1.5;color:#B5B9C9}.lt .sub{color:#555A68}
.chips{display:flex;gap:20px;margin-top:56px}.chip{font-size:24px;font-weight:700;letter-spacing:1px;padding:14px 28px;border-radius:40px;border:2px solid #5B7FFF;color:#8FA9FF}.chip.y{border-color:#E7B64A;color:#E7B64A}
.ft{position:absolute;left:128px;right:128px;bottom:64px;display:flex;justify-content:space-between;font-size:24px;letter-spacing:3px;color:#7C8196;text-transform:uppercase}
.cards{display:flex;gap:40px;margin-top:56px}.c{flex:1;background:#fff;border-radius:24px;padding:44px;box-shadow:0 8px 40px #0001}.dk .c,.c.d{background:#13131B;border:2px solid #23232F;box-shadow:none}
.c h3{font-size:36px;font-weight:700;margin-bottom:24px}.c li{list-style:none;position:relative;padding:10px 0 10px 52px;font-size:28px;line-height:1.35}.c li:before{content:'✓';position:absolute;left:0;top:12px;width:34px;height:34px;border-radius:50%;background:#D5F3E2;color:#168A4F;font-size:20px;text-align:center;line-height:34px}.c.d li:before{background:#17301F;color:#58D68D}
.tl{position:relative;display:flex;height:520px;margin-top:80px}.tl:before{content:'';position:absolute;left:0;right:0;top:260px;height:3px;background:#2F4BA8}
.m{flex:1;position:relative}.dot{position:absolute;left:50%;top:260px;width:32px;height:32px;margin:-16px 0 0 -16px;border-radius:50%;border:4px solid #5B7FFF;background:#0A0A0F}
.mt{position:absolute;left:0;right:0;padding:0 14px;text-align:center}.m.u .mt{bottom:290px}.m.d2 .mt{top:290px}.mt b{display:block;font-size:30px;color:#6F90FF}.mt span{display:block;margin-top:8px;font-size:24px;line-height:1.35;color:#B5B9C9}
.cm{display:flex;gap:40px;margin-top:64px}.cm .c{padding:40px}.cm h3{font-size:64px;color:#6F90FF;margin-bottom:16px}.cm p{font-size:26px;line-height:1.5;color:#B5B9C9}
.av{width:180px;height:180px;margin:56px auto 0;border-radius:50%;object-fit:cover;border:6px solid #3B5BDB}.nm{margin-top:28px;font-size:40px;font-weight:700}.rl{margin-top:8px;font-size:26px;color:#B5B9C9}.bx{display:inline-block;margin-top:44px;padding:28px 56px;border:2px dashed #3A3F55;border-radius:20px;font-size:28px;line-height:1.6}`;

  function brFim(d, n, total) { return `<div class="ft"><span>Onboarding · ${esc(d.cliente)} · ${String(n).padStart(2, '0')}/${String(total).padStart(2, '0')}</span><span>Studio Saldanha</span></div>`; }
  function onboardingRender(d) {
    const T = 6, p = [];
    p.push(`<section class="pg cv"><p class="ey" style="margin-top:140px">Onboarding do projeto</p><h1 class="h" style="font-size:112px">Bem-vindo(a),<br>${esc(d.cliente)}</h1><p class="sub">${esc(d.intro)}</p><div class="chips"><span class="chip">INÍCIO · ${esc(d.inicio)}</span><span class="chip y">ENTREGA PREVISTA · ${esc(d.entrega)}</span></div>${brFim(d, 1, T)}</section>`);
    const R = cols(d.recap); p.push(`<section class="pg lt"><p class="ey">O que entra nessa primeira etapa</p><h2 class="h h2">Recapitulando o que foi combinado</h2><p class="sub">${esc(d.recapSub)}</p><div class="cards">${R.map(([t, it]) => `<div class="c"><h3>${esc(t)}</h3><ul>${String(it || '').split(';').map(s => s.trim()).filter(Boolean).map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('')}</div>${brFim(d, 2, T).replace('class="ft"', 'class="ft" style="color:#8B8E99"')}</section>`);
    const M = cols(d.marcos); p.push(`<section class="pg"><p class="ey">Cronograma · ${esc(d.dias)} dias</p><h2 class="h h2">Do kickoff à entrega</h2><div class="tl">${M.map(([a, b], i) => `<div class="m ${i % 2 ? 'd2' : 'u'}"><i class="dot"></i><div class="mt"><b>${esc(a)}</b><span>${esc(b || '')}</span></div></div>`).join('')}</div>${brFim(d, 3, T)}</section>`);
    p.push(`<section class="pg dk"><p class="ey">Pra não travar o cronograma</p><h2 class="h h2">O que precisamos de ${esc(d.contato)}</h2><div class="cards"><div class="c d"><h3>Agora, no kickoff</h3><ul>${lines(d.agora).map(s => `<li>${esc(s)}</li>`).join('')}</ul></div><div class="c d"><h3>Ao longo do processo</h3><ul>${lines(d.longo).map(s => `<li>${esc(s)}</li>`).join('')}</ul></div></div>${brFim(d, 4, T)}</section>`);
    const C = cols(d.canais); p.push(`<section class="pg dk"><p class="ey">Como vamos nos comunicar</p><h2 class="h h2">Um canal, sem ruído</h2><div class="cm">${C.map(([t, s]) => `<div class="c d"><h3>${esc(t)}</h3><p>${esc(s || '')}</p></div>`).join('')}</div>${brFim(d, 5, T)}</section>`);
    p.push(`<section class="pg fn"><h2 class="h h2" style="margin-top:96px">Vamos começar.</h2><p class="sub" style="margin:20px auto 0;width:900px;font-size:30px">Qualquer dúvida ao longo do processo, é só chamar.</p><img class="av" src="/assets/matheus.webp" alt="Matheus Saldanha"><p class="nm">Matheus Saldanha</p><p class="rl">Design e marketing · Studio Saldanha</p><div class="bx">contato@omatsaldanha.com<br>@omatsaldanha<br>53 99166-2471</div>${brFim(d, 6, T)}</section>`);
    return shell('Onboarding · ' + d.cliente, O_FONTS, O_CSS, p.join('\n'));
  }
  const O_CAMPOS = [
    ['cliente', 'Cliente', 'text'], ['contato', 'Quem responde pelo cliente (ex.: Dr. Varela)', 'text'], ['inicio', 'Início (dd/mm/aaaa)', 'text'], ['entrega', 'Entrega prevista', 'text'], ['dias', 'Dias de cronograma', 'text'],
    ['intro', 'Texto de boas-vindas', 'area', 3], ['recapSub', 'Subtítulo do recap', 'text'],
    ['recap', 'Recap: uma linha por cartão, "Título | item; item; item"', 'area', 5],
    ['marcos', 'Marcos: uma linha por marco, "dd/mm | descrição" (alternam em cima e embaixo)', 'area', 7],
    ['agora', 'Precisamos agora: uma linha por item', 'area', 5], ['longo', 'Ao longo do processo: uma linha por item', 'area', 4],
    ['canais', 'Canais: três linhas, "Título | descrição"', 'area', 4]
  ];
  const O_BASE = () => ({
    cliente: '', contato: '', inicio: '', entrega: '', dias: '22',
    intro: 'Contrato assinado, projeto no ar. Este guia mostra o que acontece a partir de agora, o cronograma até a entrega e o que precisamos de você em cada etapa.', recapSub: 'Esses são os entregáveis do primeiro mês, a fundação de tudo o que vem depois.',
    recap: 'Fundação de marca | Pilares da marca, logotipo e variações; Paleta, tipografia e manual de identidade; Instagram criado; Bio, destaques e 3 posts iniciais',
    marcos: 'dd/mm | Kickoff, briefing e coleta de acessos\ndd/mm | Apresentação da identidade visual\ndd/mm | Ajustes finais conforme feedback\ndd/mm | Entrega final e ativação do Instagram',
    agora: 'Dados cadastrais: documento, razão social e endereço\nAcesso às contas que vamos usar\nFotos e materiais antigos, se houver\nUma janela na agenda para a sessão de fotos, se contratada', longo: 'Aprovação da identidade visual em até 2 dias úteis\nRetorno rápido nos ajustes solicitados',
    canais: 'WhatsApp | Canal oficial para alinhamentos rápidos, envio de aprovações e dúvidas do dia a dia.\n2 dias úteis | Prazo combinado de resposta em aprovações. Isso mantém o cronograma de pé.\nDrive | Pasta compartilhada com todos os materiais, arquivos e versões do projeto.'
  });
  const O_VARELA = () => Object.assign(O_BASE(), {
    cliente: 'Clínica Varela', contato: 'Dr. Varela', inicio: '03/09/2026', entrega: '25/09/2026',
    recap: 'Fundação de marca | Pilares da marca, logotipo e variações; Paleta, tipografia e manual de identidade; Instagram e Facebook criados; Bio, destaques e 3 posts iniciais; Conta de anúncios (BM) e e-mail digital; Links de WhatsApp com rastreio e 2 totens QR Code\nSessão de fotografia | 1h30 na clínica; Retratos do Dr. Varela; Ambiente e equipamentos; Banco de imagens próprio para o Instagram',
    marcos: '03/09 | Kickoff, briefing e coleta de acessos\n08/09 | Sessão de fotografia na clínica\n15/09 | Apresentação da identidade visual\n19/09 | Ajustes finais conforme feedback\n22/09 | Bio, destaques, posts iniciais e totens prontos\n25/09 | Entrega final e ativação do Instagram',
    agora: 'Dados cadastrais: CNPJ/CPF, razão social e endereço\nAcesso ao e-mail digital criado para o projeto\nFotos antigas da clínica, se ainda tiver\nUma janela de 1h30 na agenda para a sessão de fotos', longo: 'Aprovação da identidade visual em até 2 dias úteis\nAutorização para a secretária responder dúvidas de agenda e atendimento\nRetorno rápido nos ajustes solicitados'
  });


  /* ---------------------------------------------------------------- PROPOSTA DE FOTOS (B2C, mesma identidade) */
  const F_CAMPOS = [
    ['cliente', 'Cliente', 'text'], ['tipo', 'Nome do ensaio', 'text'], ['data', 'Data', 'text'], ['subtitulo', 'Subtítulo da capa', 'text'], ['frase', 'Frase da capa (opcional)', 'text'],
    ['mosaTitulo', 'Mosaico: título (use *destaque*)', 'text'], ['mosaLegenda', 'Mosaico: legenda', 'text'], ['fotos', 'Mosaico: um endereço de foto por linha (até 6; ex.: /fotos/26-de-novembro/t/IMG_2228.jpg)', 'area', 6],
    ['inclTitulo', 'Incluído: título', 'text'], ['horas', 'Horas de trabalho (número grande)', 'text'], ['incl', 'Incluído: uma linha por etapa, "Nome | descrição | 2h"', 'area', 4], ['entrega', 'O que você recebe e prazo', 'area', 2],
    ['extraTitulo', 'Brinde e adicionais: título', 'text'], ['extras', 'Brinde e adicionais: uma linha por item, "ETIQUETA | Nome | descrição | preço"', 'area', 5],
    ['preco', 'Valor à vista (R$)', 'text'], ['cartao', 'Total no cartão em 5x, com taxas do Asaas (vazio = calcula)', 'text'], ['linkPag', 'Link de pagamento (Asaas)', 'text'], ['fora', 'Observação do valor', 'text'], ['fecho', 'Frase final', 'text']
  ];
  const F_BASE = () => ({
    cliente: '', tipo: 'Ensaio na praia', data: hoje(), subtitulo: 'Duas horas de fotos ao pôr do sol, com direção de pose e edição incluída.', frase: 'Luz dourada, areia e você.',
    mosaTitulo: 'O clima das fotos, *na luz da hora dourada.*', mosaLegenda: 'Trabalhos meus, na mesma luz dourada que vamos buscar na praia.',
    fotos: '/fotos/26-de-novembro/t/IMG_2228.jpg\n/fotos/26-de-novembro/t/IMG_2225.jpg\n/fotos/28-de-novembro/t/IMG_2357.jpg\n/fotos/28-de-novembro/t/IMG_2358.jpg\n/fotos/26-de-novembro/t/IMG_2221.jpg\n/fotos/28-de-novembro/t/IMG_2277.jpg',
    inclTitulo: 'Cinco horas *de trabalho por você.*', horas: '5',
    incl: 'Deslocamento | Ida e volta até a praia, por minha conta. | 2h\nEnsaio | Duas horas de fotos, com direção de pose e no melhor da luz. | 2h\nEdição | Cor e luz tratadas em todas as fotos entregues. | 1h',
    entrega: 'Você recebe cerca de 50 fotos editadas, em alta resolução, em uma galeria online. Entrega em 5 dias úteis.',
    extraTitulo: 'Um brinde *e dois adicionais.*',
    extras: 'DE BRINDE | Mini-reel de 15 segundos | Um vídeo curto com as suas melhores fotos, em movimento e com música, pronto para postar. | Incluso\nADICIONAL | Álbum de fotos | Fotolivro premium 15x15 cm, com 20 páginas, montado com as suas fotos favoritas. | + R$ 250\nADICIONAL | Entrega expressa | Suas fotos editadas em 24 horas, em vez dos 5 dias úteis do padrão. | + R$ 100',
    preco: 500, cartao: '', linkPag: '', fora: 'Os adicionais somam ao valor, e o link de pagamento é ajustado para o total.',
    fecho: 'Vamos fazer fotos que você queira mostrar.'
  });
  function fotosRender(d) {
    let n = 1; const pages = []; const v = Number(d.preco) || 0, cc = cartao(v, d.cartao);
    pages.push(pCover(d));
    const F = lines(d.fotos).slice(0, 6);
    if (F.length) { n++; const full = F.length >= 6;
      pages.push(`<section class="pg"><p class="eyebrow">O clima</p><h2 class="t">${fmt(d.mosaTitulo)}</h2><p class="lead" style="margin-top:16px;font-size:26px">${esc(d.mosaLegenda)}</p><div class="mos${full ? '' : ' n'}" style="--n:${F.length}">${F.map((u, i) => `<img src="${esc(u)}" alt=""${full ? (i === 0 ? ' class="a"' : i === 1 ? ' class="b"' : '') : ''}>`).join('')}</div>${pgFoot(d, n)}</section>`); }
    const I = cols(d.incl); if (I.length) { n++;
      pages.push(`<section class="pg"><p class="eyebrow">O que está incluído</p><h2 class="t">${fmt(d.inclTitulo)}</h2><div class="big"><p class="bn">${esc(d.horas)}h</p><p class="bl">DE TRABALHO</p></div><div class="egrid" style="margin-top:112px">${I.map(([a, b, c]) => `<div class="ec"><p class="en">${esc(c || '')}</p><p class="et">${esc(a)}</p><p class="ed">${esc(b || '')}</p></div>`).join('')}</div><p class="call">${esc(d.entrega)}</p>${pgFoot(d, n)}</section>`); }
    const X = cols(d.extras); if (X.length) { n++;
      pages.push(`<section class="pg"><p class="eyebrow">Brinde e adicionais</p><h2 class="t">${fmt(d.extraTitulo)}</h2><div class="egrid">${X.map(([tg, a, b, c]) => `<div class="ec fx"><p class="tg">${esc(tg || '')}</p><p class="et">${esc(a)}</p><p class="ed">${esc(b || '')}</p><p class="ep">${esc(c || '')}</p></div>`).join('')}</div>${pgFoot(d, n)}</section>`); }
    n++; pages.push(`<section class="pg"><p class="eyebrow">Investimento</p><h2 class="t">Valor <i class="g">fechado.</i></h2><div class="ptop"><p class="lab">EM 5X NO CARTÃO</p><p class="pbig m">${brl2(cc.p)}</p><p class="psub">${brl2(cc.tot)} no cartão, ou ${brl(v)} à vista</p></div>${payBtn(d.linkPag)}<div class="ocols"><div class="pc"><p class="pcl">OPÇÃO 1</p><p class="pct">À vista</p><div class="pr"><span>Pagamento único, Pix ou boleto</span><b>${brl(v)}</b></div></div><div class="pc"><p class="pcl">OPÇÃO 2</p><p class="pct">No cartão</p><div class="pr"><span>Em 5x, taxas inclusas</span><b>5x ${brl2(cc.p)}</b></div><div class="pr"><span>Total no cartão</span><b>${brl2(cc.tot)}</b></div></div></div>${d.fora ? `<p class="pn">${esc(d.fora)}</p>` : ''}${pgFoot(d, n)}</section>`);
    n++; pages.push(pClosing(d, n));
    return shell('Proposta · ' + d.cliente, P_FONTS, P_CSS, pages.join('\n'));
  }

  window.MODELOS = {
    proposta: { titulo: 'Proposta comercial', kind: 'proposta', campos: P_CAMPOS, padrao: ctx => Object.assign(P_BASE(), { cliente: (ctx && ctx.cliente) || '', preco: (ctx && ctx.preco) || 900 }), presets: { 'Letícia, escritora': P_LETICIA }, render: propostaRender },
    fotos: { titulo: 'Proposta de fotos', kind: 'proposta', campos: F_CAMPOS, padrao: ctx => Object.assign(F_BASE(), { cliente: (ctx && ctx.cliente) || '', preco: (ctx && ctx.preco) || 500 }), presets: {}, render: fotosRender },
    onboarding: { titulo: 'Onboarding', kind: 'onboarding', campos: O_CAMPOS, padrao: ctx => { const b = O_BASE(), c = ctx || {}; b.cliente = c.cliente || ''; const i = parseBr(c.inicio) || new Date(); b.inicio = dmy(i); b.entrega = dmy(addD(i, 22)); const off = [0, 7, 15, 22]; b.marcos = lines(b.marcos).map((l, k) => dm(addD(i, off[k] || 0)) + ' |' + l.split('|').slice(1).join('|')).join('\n'); return b; }, presets: { 'Clínica Varela': O_VARELA }, render: onboardingRender }
  };
})();
