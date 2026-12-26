{
  const $ = id => document.getElementById(id);
  const icone = n => `<i class="ic" style="--i:url(imagens/icones/${n}.svg)"></i>`;
  const ESTADOS = { pronto: 'Concluído', andamento: 'Análise concluída, painel em revisão' };
  const ICONES = { 'SQL': 'sql', 'Python': 'python', 'Python (Pandas)': 'pandas', 'Python (regressão)': 'python',
    'Excel': 'microsoftexcel', 'Power BI': 'powerbi', 'Power BI (DAX)': 'powerbi', 'Power Query': 'powerquery' };

  // Modo escuro: a escolha fica guardada no navegador do visitante.
  const pintarBotao = () => {
    const escuro = document.documentElement.dataset.tema === 'escuro';
    const texto = escuro ? 'Ativar modo claro' : 'Ativar modo escuro';
    $('tema').innerHTML = icone(escuro ? 'sol' : 'lua');
    $('tema').title = texto;
    $('tema').setAttribute('aria-label', texto);
  };
  $('tema').addEventListener('click', () => {
    const tema = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    document.documentElement.dataset.tema = tema;
    try { localStorage.setItem('tema', tema); } catch (e) {}
    pintarBotao();
  });
  pintarBotao();

  if ($('abrir')) {
    const alternar = aberto => { $('menu').classList.toggle('aberto', aberto); $('abrir').setAttribute('aria-expanded', aberto); };
    $('abrir').addEventListener('click', () => alternar(!$('menu').classList.contains('aberto')));
    $('menu').addEventListener('click', e => e.target.closest('a') && alternar(false));
  }

  // Botão Explorar: 40 s por volta em repouso e 8 s com o mouse em cima, sem salto na troca.
  const explorar = document.querySelector('.explorar');
  const giro = explorar?.querySelector('rect').getAnimations?.()[0];
  if (giro) {
    let quadro;
    const acelerar = alvo => {
      cancelAnimationFrame(quadro);
      const passo = () => {
        const falta = alvo - giro.playbackRate;
        giro.playbackRate = Math.abs(falta) < .02 ? alvo : giro.playbackRate + falta * .08;
        if (giro.playbackRate !== alvo) quadro = requestAnimationFrame(passo);
      };
      passo();
    };
    for (const e of ['mouseenter', 'focus']) explorar.addEventListener(e, () => acelerar(5));
    for (const e of ['mouseleave', 'blur']) explorar.addEventListener(e, () => acelerar(1));
  }

  if ($('lista')) {
    const celula = (titulo, texto) => `<div><h4>${titulo}</h4><p>${texto}</p></div>`;
    const identidade = c => c ? ` style="--escura:${c.escura};--principal:${c.principal};--claro-marca:${c.fundo};--filete:${c.filete}"` : '';
    $('lista').innerHTML = PROJETOS.map((p, i) => `<article class="projeto${p.cores ? ' marca' : ''}"${identidade(p.cores)}>
      <header>
        <div class="empresa">${p.marca ? `<img src="${p.marca}" alt="" width="48" height="36">` : ''}<p>${p.empresa}<small>${p.setor}</small></p></div>
        <p class="selo">${ESTADOS[p.estado]}</p>
        <h3>${i + 1}. ${p.titulo}</h3>
      </header>
      <div class="celulas">${celula('Problema', p.problema)}${celula('Abordagem', p.abordagem)}${celula('Resultado', p.achado)}${celula('Recomendação', p.recomendacao)}</div>
      <img src="${p.imagem}" alt="${p.alt}" loading="lazy">
      <ul class="chips">${p.ferramentas.split(', ').map(f => `<li>${icone(ICONES[f] || 'graficos')}${f}</li>`).join('')}</ul>
      <div class="links">${Object.entries(p.links).filter(([, u]) => u).map(([t, u]) => `<a href="${u}">${t}</a>`).join('')}</div>
    </article>`).join('');

    $('contatos').innerHTML = [
      CONTATO.email && ['gmail', 'E-mail', CONTATO.email, 'mailto:' + CONTATO.email],
      CONTATO.linkedin && ['linkedin', 'LinkedIn', CONTATO.linkedin.split('/in/')[1], CONTATO.linkedin],
      CONTATO.github && ['github', 'GitHub', CONTATO.github.split('/').pop(), CONTATO.github]
    ].filter(Boolean).map(([i, t, v, u]) => `<a href="${u}">${icone(i)}<small>${t}</small>${v}</a>`).join('');
  }

  // Gráfico do estudo de caso: cada página traz os seus números em GRAFICO.
  if ($('escala')) {
    const { inicio, series, grupos, fortes, dados } = GRAFICO;
    const NOMES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const mes = i => `${NOMES[(inicio[1] + i) % 12]}/${inicio[0] + Math.floor((inicio[1] + i) / 12)}`;
    const decimal = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 1 });
    const FORMATOS = {
      reais: v => (v < 0 ? '−' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR'),
      pct: v => decimal(v) + '%',
      dias: v => decimal(v) + ' dias',
      numero: v => v.toLocaleString('pt-BR')
    };
    const valor = (i, k) => FORMATOS[series[k].tipo](dados[i][k]);
    const forte = i => fortes ? fortes.includes(i) : i >= grupos[grupos.length - 1][0];
    $('tabela').innerHTML = dados.map((d, i) => `<tr><td>${mes(i)}</td><td>${valor(i, 0)}</td><td>${valor(i, 1)}</td></tr>`).join('');

    const svg = $('escala'), cursor = $('mes');

    // Dois painéis com o mesmo eixo de meses, ambos com barras a partir de zero.
    function desenhar() {
      const L = svg.clientWidth, A = svg.clientHeight, passo = L / dados.length, sel = +cursor.value;
      const alt = (A - 84) / 2, base1 = 24 + alt, base2 = base1 + 30 + alt;
      const vao = Math.max(2, passo * .22);
      const barras = (k, base) => {
        const { max, min = 0 } = series[k], escala = alt / (max - min), zero = base + min * escala;
        return dados.map((d, i) => {
          const h = Math.abs(d[k]) * escala;
          const cor = i === sel ? 'var(--sinal)' : forte(i) ? 'var(--cinza)' : 'var(--barra)';
          return `<rect x="${i * passo + vao / 2}" y="${d[k] < 0 ? zero : zero - h}" width="${passo - vao}" height="${h}" fill="${cor}"/>`;
        }).join('') + (min < 0 ? `<path d="M0 ${zero}H${L}" stroke="var(--cinza)" fill="none"/>` : '');
      };
      const rotulos = grupos.map(([i, texto], n) => {
        const x = i * passo, noFim = n > 0 && L - x < texto.length * 7.5 + 8;
        return `${n ? `<path d="M${x} ${base2}v26" stroke="var(--tinta)" fill="none"/>` : ''}
        <text x="${noFim ? L : n ? x + 8 : 0}" y="${base2 + (noFim ? 40 : 20)}"${noFim ? ' text-anchor="end"' : ''}>${texto}</text>`;
      }).join('');
      svg.setAttribute('viewBox', `0 0 ${L} ${A}`);
      svg.innerHTML = `<text x="0" y="13">${series[0].titulo}</text>${barras(0, base1)}
        <text x="0" y="${base1 + 21}">${series[1].titulo}</text>${barras(1, base2)}
        <path d="M0 ${base2 + .5}H${L}" stroke="var(--tinta)" fill="none"/>${rotulos}`;
      $('leitura').innerHTML = `${mes(sel)}: ${series.map((s, k) => `<b>${valor(sel, k)}</b> ${s.leitura}`).join(', ')}`;
      cursor.setAttribute('aria-valuetext', `${mes(sel)}: ${series.map((s, k) => `${valor(sel, k)} ${s.leitura}`).join(', ')}`);
    }

    function apontar(e) {
      const q = svg.getBoundingClientRect();
      const i = Math.max(0, Math.min(dados.length - 1, Math.floor((e.clientX - q.left) / q.width * dados.length)));
      if (i !== +cursor.value) { cursor.value = i; desenhar(); }
    }
    svg.addEventListener('pointermove', apontar);
    svg.addEventListener('pointerdown', apontar);
    cursor.addEventListener('input', desenhar);
    const observador = new ResizeObserver(desenhar);
    observador.observe(svg);
  }
}
