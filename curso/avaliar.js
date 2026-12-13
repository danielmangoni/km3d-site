// Avaliação por foto: põe, no fim de cada aula com teste, um bloco para o aluno mandar a foto da peça
// e ver a análise técnica (acertos, erros, causa e ajuste). Só funciona dentro do curso aberto pelo
// /curso/ (que define window.__km3dAvaliar com o login do aluno). A foto não é guardada.
(() => {
  const avaliar = window.__km3dAvaliar;
  const curso = document.currentScript?.dataset.curso;
  if (typeof avaliar !== 'function' || !curso) return;

  const css = `
.km3d-av{margin:14px 0 4px;border:1.5px solid #d9e0f3;border-radius:16px;padding:14px;display:grid;gap:10px;background:#f6f8ff;color:#101c47;font:15px/1.5 'Segoe UI',Arial,sans-serif}
.km3d-av [hidden]{display:none!important}
.km3d-av .k-area{display:grid;gap:10px}
.km3d-av h4{margin:0;font:700 16px 'Segoe UI',Arial,sans-serif}
.km3d-av p{margin:0}
.km3d-av .k-m{font-size:13px;color:#516080}
.km3d-av button{min-height:44px;border-radius:30px;border:0;background:#101c47;color:#fff;font:700 15px 'Segoe UI',Arial,sans-serif;padding:0 18px;cursor:pointer;justify-self:start}
.km3d-av button.k-alt{background:transparent;color:#101c47;border:1.5px solid #d9e0f3}
.km3d-av button:disabled{opacity:.6;cursor:wait}
.km3d-av input[type=file]{font:14px 'Segoe UI',Arial,sans-serif;max-width:100%}
.km3d-av textarea{font:15px 'Segoe UI',Arial,sans-serif;border:1.5px solid #d9e0f3;border-radius:12px;padding:10px;min-height:60px;resize:vertical;width:100%;box-sizing:border-box}
.km3d-av img.k-prev{max-width:180px;max-height:180px;border-radius:10px;object-fit:cover}
.km3d-av .k-res{border-radius:12px;padding:12px;background:#fff;border:1px solid #d9e0f3;display:grid;gap:8px}
.km3d-av .k-selo{display:inline-block;border-radius:99px;padding:3px 12px;font-weight:700;font-size:14px}
.km3d-av .k-passou{background:#dff6e7;color:#156b37}.km3d-av .k-quase{background:#fff3d6;color:#7a5300}
.km3d-av .k-refazer{background:#fdeeee;color:#a32020}.km3d-av .k-foto_ruim{background:#eef1ff;color:#2834da}
.km3d-av ul{margin:0;padding-left:20px}
.km3d-av .k-err{color:#a32020}
.km3d-av .k-erro li{margin-bottom:6px}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  const NOMES = { passou: 'Passou', quase: 'Quase lá', refazer: 'Vale refazer', foto_ruim: 'Foto não deu para avaliar' };
  const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
  const chave = aula => `km3d-av-${curso}-${aula}`;

  function mostrar(caixa, r, restantes) {
    const a = r.avaliacao || r;
    const res = el('div', { className: 'k-res' });
    const topo = el('p', {}, el('span', { className: 'k-selo k-' + a.resultado, textContent: NOMES[a.resultado] || a.resultado }));
    if (a.resultado !== 'foto_ruim') topo.append(' ', el('b', { textContent: `Nota ${a.nota}/10` }));
    res.append(topo, el('p', { textContent: a.resumo }));
    if (a.acertos?.length) res.append(el('h4', { textContent: 'O que ficou certo' }), el('ul', {}, ...a.acertos.map(t => el('li', { textContent: '✓ ' + t }))));
    if (a.erros?.length) res.append(el('h4', { textContent: 'O que corrigir' }), el('ul', { className: 'k-erro' }, ...a.erros.map(x =>
      el('li', {}, el('b', { textContent: x.problema }), el('br'), 'Causa provável: ' + x.causa, el('br'), 'Ajuste: ' + x.ajuste))));
    if (a.proximo_passo) res.append(el('p', {}, el('b', { textContent: 'Próxima tentativa: ' }), a.proximo_passo));
    const rod = [];
    if (a.confianca && a.confianca !== 'alta') rod.push(`Confiança da análise: ${a.confianca === 'media' ? 'média' : 'baixa'} (uma foto mais clara ajuda).`);
    if (typeof restantes === 'number') rod.push(restantes > 0 ? `Você ainda pode mandar ${restantes} foto${restantes > 1 ? 's' : ''} nesta aula.` : 'Você usou todas as avaliações desta aula.');
    rod.push('Análise feita por IA: pode errar. Use como segunda opinião.');
    res.append(el('p', { className: 'k-m', textContent: rod.join(' ') }));
    caixa.replaceChildren(res);
  }

  async function reduzir(arq) {
    const bmp = await createImageBitmap(arq, { imageOrientation: 'from-image' });
    const lado = 1568, k = Math.min(1, lado / Math.max(bmp.width, bmp.height));
    const c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85));
    const b64 = await new Promise((ok, erro) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.onerror = erro; fr.readAsDataURL(blob); });
    return { b64, url: URL.createObjectURL(blob) };
  }

  for (const det of document.querySelectorAll('details[data-id]')) {
    const testes = det.querySelectorAll('.test');
    if (!testes.length) continue;
    const aula = det.dataset.id;
    const bloco = el('div', { className: 'km3d-av' });
    const abrir = el('button', { type: 'button', textContent: '📷 Avaliar minha peça' });
    const intro = el('p', { className: 'k-m', textContent: 'Terminou o teste? Mande uma foto da peça e receba uma análise técnica: o que ficou certo, o que corrigir e como.' });
    const area = el('div', { hidden: true, className: 'k-area' });
    const arq = el('input', { type: 'file', accept: 'image/*' });
    const prev = el('img', { className: 'k-prev', hidden: true, alt: 'Foto escolhida' });
    const nota = el('textarea', { maxLength: 300, placeholder: 'Opcional: conte o que mudou ou o que achou estranho (ex.: "usei PETG a 250 °C").' });
    const aviso = el('p', { className: 'k-m', textContent: 'Dica: luz de lado, fundo liso, foto de perto e sem zoom. Mostre só a peça (sem rostos). A foto é usada só para esta análise e não fica guardada; o texto da avaliação fica no seu histórico do curso.' });
    const enviar = el('button', { type: 'button', textContent: 'Enviar para avaliação', disabled: true });
    const msg = el('p', { className: 'k-err', hidden: true });
    const saida = el('div');
    area.append(arq, prev, nota, aviso, enviar, msg);
    bloco.append(el('h4', { textContent: 'Avaliação da sua peça' }), intro, abrir, area, saida);
    (det.querySelector('label.done') || testes[testes.length - 1]).before(bloco);

    try { const salvo = JSON.parse(localStorage.getItem(chave(aula)) || 'null'); if (salvo) mostrar(saida, salvo); } catch { }

    let foto = null;
    abrir.onclick = () => { area.hidden = false; abrir.hidden = true; arq.click(); };
    arq.onchange = async () => {
      msg.hidden = true; foto = null; enviar.disabled = true;
      const f = arq.files[0]; if (!f) return;
      try { foto = await reduzir(f); prev.src = foto.url; prev.hidden = false; enviar.disabled = false; }
      catch { msg.textContent = 'Não consegui abrir essa foto. Tente uma JPG ou PNG.'; msg.hidden = false; }
    };
    enviar.onclick = async () => {
      if (!foto) return;
      enviar.disabled = true; msg.hidden = true; enviar.textContent = 'Analisando… (uns 20 segundos)';
      try {
        const r = await avaliar({ curso, aula, imagem: foto.b64, tipo: 'image/jpeg', nota: nota.value.trim() });
        mostrar(saida, r, r.restantesNaAula);
        try { localStorage.setItem(chave(aula), JSON.stringify(r.avaliacao)); } catch { }
        area.hidden = true; abrir.hidden = false; abrir.textContent = '📷 Mandar outra foto';
        arq.value = ''; prev.hidden = true; foto = null;
      } catch (e) {
        msg.textContent = e.message || 'Não deu certo agora. Tente de novo em instantes.'; msg.hidden = false;
        enviar.disabled = false;
      } finally { enviar.textContent = 'Enviar para avaliação'; }
    };
  }
})();
