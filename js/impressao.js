'use strict';
/* Parana Pecas — impressao / PDF / JPEG / relatorios */

  function imprimirSelecionados(id, tipo, assinaturaImg = null) { const c = clientes.find(x => x.id === id); const checks = document.querySelectorAll(`.sel-${id}:checked`); const indices = Array.from(checks).map(cb => parseInt(cb.value)); if (indices.length === 0) return Swal.fire('Aviso', "Selecione itens", 'warning'); const selecionados = indices.map(idx => c.itens[idx]); const totalS = selecionados.reduce((a, i) => a + (Number(i.valor) || 0), 0); gerarImpressao(c, selecionados, totalS, tipo, "COMPROVANTE DE VENDA", assinaturaImg); }
  function imprimirExtratoGeral(id){ let c = clientes.find(x => x.id === id); if(!c.itens.length)return; let t = c.itens.reduce((a, i) => a + (Number(i.valor) || 0), 0); gerarImpressao(c, c.itens, t, 'extrato', "EXTRATO GERAL"); }
  
  function _itensMarcados(c) {
      return Array.from(document.querySelectorAll(`.sel-${c.id}:checked`))
          .map(cb => c.itens[parseInt(cb.value)])
          .filter(Boolean);
  }

  function imprimirExtratoDebitos(id) {
      let c = clientes.find(x => x.id === id);
      if(!c) return;
      let marcados = _itensMarcados(c);
      if (marcados.length > 0) {
          let totalSel = marcados.reduce((a, i) => a + (Number(i.valor) || 0), 0);
          return gerarImpressao(c, marcados, totalSel, 'extrato', 'EXTRATO - ITENS SELECIONADOS');
      }
      let pendentes = c.itens.filter(i => !i.pago);
      if(pendentes.length === 0) return Swal.fire('Aviso', 'Este cliente não possui débitos pendentes.', 'info');
      let totalPend = pendentes.reduce((a, i) => a + (Number(i.valor) || 0), 0);
      gerarImpressao(c, pendentes, totalPend, 'extrato', 'EXTRATO DE DÉBITOS PENDENTES');
  }

  function gerarRelatorioAssinaturas(id) {
      let c = clientes.find(x => x.id === id);
      if (!c) return;
      let marcados = _itensMarcados(c);
      let soSelecao = marcados.length > 0;
      let assinados = (soSelecao ? marcados : c.itens).filter(i => i.assinatura);
      if (assinados.length === 0) {
          return Swal.fire('Aviso', soSelecao ? 'Nenhum dos itens selecionados tem assinatura registrada.' : 'Nenhuma assinatura registrada para este cliente.', 'info');
      }
      assinados.sort((a, b) => new Date(b.data) - new Date(a.data));
      const logoHtml = logoBase64 ? `<img src="${logoBase64}" style="max-height:60px; display:block; margin:0 auto 5px auto;">` : '';
      let html = `
      <style>
        .audit-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        .audit-table td { border: 1px solid #ccc; padding: 10px; vertical-align: middle; }
        .audit-info { width: 60%; }
        .audit-img { width: 40%; text-align: center; background: #f5f5f5; }
        .audit-img img { max-width: 100%; max-height: 80px; }
      </style>
      <div style="background:#fff; color:#000; padding:20px; font-family:Arial, sans-serif;">
          <div style="text-align:center; border-bottom: 2px solid #000; padding-bottom:10px;">
              ${logoHtml}
              <h2 style="margin:5px 0;">RELATÓRIO DE AUDITORIA DE RETIRADAS</h2>
              <div style="font-size:12px;">${empDados.nome}</div>
          </div>
          <div style="margin-top:20px; font-size:14px;">
              <b>CLIENTE:</b> ${c.nome.toUpperCase()}<br>
              <b>CPF/CNPJ:</b> ${c.cpf_cnpj || 'Não informado'}<br>
              <b>TOTAL DE ASSINATURAS:</b> ${assinados.length}${soSelecao ? ' (somente itens selecionados)' : ''}
          </div>
          <table class="audit-table">
              <tr style="background:#ddd; font-weight:bold;">
                  <td style="text-align:center;">DETALHES DA RETIRADA</td>
                  <td style="text-align:center;">ASSINATURA REGISTRADA</td>
              </tr>
              ${assinados.map(i => `
              <tr>
                  <td class="audit-info">
                      <b>DATA:</b> ${formatarDataBR(i.data)}<br>
                      <b>ITEM:</b> ${i.desc.toUpperCase()}<br>
                      <b>VALOR:</b> ${formatarMoeda(i.valor)}<br>
                      <b>STATUS:</b> ${i.pago ? '<span style="color:green">PAGO</span>' : '<span style="color:red">EM ABERTO</span>'}
                  </td>
                  <td class="audit-img">
                      <img src="${i.assinatura}">
                  </td>
              </tr>
              `).join('')}
          </table>
          <div style="margin-top:30px; font-size:10px; text-align:center; color:#666;">
              Relatório gerado em ${new Date().toLocaleString()} - Sistema Gestão Pro
          </div>
      </div>
      `;
      document.getElementById('printContent').innerHTML = html;
      document.getElementById('printOverlay').style.display = 'block';
      window._ultimoPrintNome = (c.nome || 'auditoria').replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
  }

  function gerarImpressao(c, itens, total, tipo, titulo, assinaturaNova = null) {
    const logoHtml = logoBase64 ? `<img src="${logoBase64}" style="max-height:60px; display:block; margin:0 auto 5px auto;">` : '';
    let totalPago = itens.reduce((acc, i) => acc + (Number(i.pagoValor) || 0), 0); let saldoDevedor = total - totalPago; let imgFinal = assinaturaNova || (itens.find(i=>i.assinatura)?.assinatura);
    
    let tabelaTotais = `
    <style>
        .blue { color: #0000AA !important; -webkit-print-color-adjust: exact; } 
        .green { color: #008000 !important; -webkit-print-color-adjust: exact; } 
        .red { color: #FF0000 !important; -webkit-print-color-adjust: exact; } 
    </style>
    <table class="totals-table">
        <tr><td class="label blue">TOTAL:</td><td class="value blue">${formatarMoeda(total)}</td></tr>
        <tr><td class="label green">PAGO:</td><td class="value green">${formatarMoeda(totalPago)}</td></tr>
        <tr><td class="label red">SALDO DEVEDOR:</td><td class="value red">${formatarMoeda(saldoDevedor)}</td></tr>
    </table>`;

    let cssTableItems = `
        .items-table th:nth-child(1), .items-table td:nth-child(1) { text-align: left !important; padding-left: 5px; }
        .items-table th:nth-child(2), .items-table td:nth-child(2) { text-align: center !important; }
        .items-table th:nth-child(3), .items-table td:nth-child(3) { text-align: right !important; }
    `;

    let headerLayout = `
        <div style="display:flex; align-items:center; border-bottom:2px solid #000; padding-bottom:10px; margin-bottom:10px;">
            <div style="width:100px; margin-right:15px; text-align:center;">${logoHtml}</div>
            <div style="flex:1; text-align:left;">
                <div style="font-size:20px; font-weight:900; color:#0d47a1; margin-bottom:5px;">${empDados.nome}</div>
                <div style="font-size:12px; font-weight:bold; color:#333;">${empDados.end}</div>
                <div style="font-size:12px; font-weight:bold; color:#333;">${empDados.tel}</div>
                <div style="font-size:12px; font-weight:bold; color:#333;">CNPJ: ${empDados.cnpj}</div>
            </div>
        </div>
    `;

    if(tipo === 'cupom'){
        headerLayout = `${logoHtml}<br><div class="title-lg" style="font-size:12px">${empDados.nome}</div><div style="font-size:10px">${empDados.end}<br>${empDados.tel}</div><div style="border-bottom: 2px solid #000; margin: 10px 0;"></div>`;
    }

    let conteudo = `
    <style>
    .print-area-container { background: #fff !important; color: #000 !important; width: auto; height: auto; display: inline-block; max-width: 100%; }
    .print-documento { box-sizing: border-box; background: #fff; }
    .main-table { width: 100%; border-collapse: collapse; margin-top: 10px; } 
    .main-table th { background-color: #ccc !important; color: #000 !important; font-weight: 900; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 6px; font-size: ${tipo === 'cupom' ? '12px' : '16px'}; -webkit-print-color-adjust: exact; print-color-adjust: exact; } 
    .main-table td { border-bottom: 1px dashed #000; padding: 8px 6px; font-weight: bold; font-size: ${tipo === 'cupom' ? '12px' : '16px'}; color: #000 !important; } 
    ${cssTableItems}
    .text-left { text-align: left; } 
    .bold { font-weight: 800; } 
    .title-lg { font-size: ${tipo === 'cupom' ? '16px' : '22px'}; font-weight: 800; text-transform: uppercase; color: #000; } 
    .totals-table { width: auto; margin-left: auto; margin-top: 15px; border-collapse: collapse; }
    .totals-table td { padding: 2px 10px; text-align: right; border: none; font-weight: 900; font-size: ${tipo === 'cupom' ? '14px' : '20px'}; color: #000; }
    .label { font-weight: normal; font-size: ${tipo === 'cupom' ? '12px' : '16px'}; text-align: right; }
    </style>
    <div class="print-area-container">
        <div class="print-documento" data-tipo="${tipo}" style="width:${tipo==='cupom'?'80mm':'min(820px, 100%)'}; margin:0 auto; padding:16px 14px; font-family:Arial,sans-serif; text-align:center; color:#000; font-size:${tipo==='cupom'?'12px':'16px'};">
            ${headerLayout}
            <div class="title-lg" style="margin-top:10px;">${titulo}</div>
            <div class="text-left" style="margin-top:10px; border-bottom:1px solid #000; padding-bottom:5px;">
                <b>CLIENTE:</b> ${c.nome.toUpperCase()}<br>
                ${c.cpf_cnpj ? '<b>CPF/CNPJ:</b> '+c.cpf_cnpj : ''}
            </div>
            <table class="main-table items-table">
                <thead><tr><th>ITEM</th><th>QTD</th><th>VALOR</th></tr></thead>
                <tbody>${itens.map(i => {
                    let descExtra = "";
                    let pg = Number(i.pagoValor) || 0;
                    if(pg > 0 && !i.pago) descExtra = ` <br><small style="font-weight:normal;">(Pago: ${formatarMoeda(pg)})</small>`;
                    
                    if(i.pago) descExtra += ` <br><span style="border: 2px solid #2e7d32; color: #2e7d32; padding: 2px 4px; font-size: 10px; border-radius: 4px; font-weight: 900; display: inline-block; margin-top: 4px; background: rgba(46,125,50,0.1);">PAGO! PRODUTO ENTREGUE</span>`;

                    return `<tr><td>${i.desc.toUpperCase()}${descExtra}</td><td>${i.qtd||1}</td><td>${formatarMoeda(i.valor)}</td></tr>`;
                }).join('')}</tbody>
            </table>
            ${tabelaTotais}
            <div style="clear:both"></div>
            ${imgFinal ? `<div style="margin-top:20px; text-align:center;"><img src="${imgFinal}" style="max-height:60px;"><br>Assinado Digitalmente</div>` : '<br><br>__________________________<br>Assinatura'}
        </div>
    </div>`;
    
    document.getElementById('printContent').innerHTML = conteudo;
    document.getElementById('printOverlay').style.display = 'block';
    window._ultimoPrintNome = (c.nome || 'extrato').replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
    window._notaAtual = {
      titulo: titulo,
      cliente: (c.nome || '').toUpperCase(),
      documento: c.cpf_cnpj || '',
      itens: itens.map(i => ({
        desc: String(i.desc || '').toUpperCase(),
        qtd: i.qtd || 1,
        valor: formatarMoeda(i.valor)
      })),
      total: formatarMoeda(total),
      pago: formatarMoeda(totalPago),
      saldo: formatarMoeda(saldoDevedor),
      empresa: {
        nome: (empDados && empDados.nome) || '',
        end: (empDados && empDados.end) || '',
        tel: (empDados && empDados.tel) || '',
        cnpj: (empDados && empDados.cnpj) || ''
      }
    };
  }

  function _quebrarTexto(ctx, texto, max) {
      const palavras = String(texto || '').split(/\s+/).filter(Boolean);
      const linhas = [];
      let atual = '';
      palavras.forEach(palavra => {
          const teste = atual ? atual + ' ' + palavra : palavra;
          if (ctx.measureText(teste).width > max && atual) {
              linhas.push(atual);
              atual = palavra;
          } else {
              atual = teste;
          }
      });
      if (atual) linhas.push(atual);
      return linhas.length ? linhas : [''];
  }

  function _carregarLogoNota() {
      return new Promise(resolve => {
          if (typeof logoBase64 === 'undefined' || !logoBase64) return resolve(null);
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = logoBase64;
      });
  }

  function _desenharNotaNitida() {
      const nota = window._notaAtual;
      if (!nota) return Promise.reject(new Error('Nenhuma notinha aberta.'));
      return _carregarLogoNota().then(logo => {
          const largura = 1080;
          const margem = 40;
          const fonte = 32;
          const passo = 48;
          const util = largura - margem * 2;
          const ctxMede = document.createElement('canvas').getContext('2d');
          ctxMede.font = '700 ' + fonte + 'px Arial';
          let altura = 560;
          nota.itens.forEach(item => {
              altura += _quebrarTexto(ctxMede, item.desc, util - 280).length * passo;
          });
          altura += 260;
          const canvas = document.createElement('canvas');
          canvas.width = largura;
          canvas.height = altura;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, largura, altura);
          ctx.textBaseline = 'top';
          let y = 28;
          if (logo) {
              const lh = 88;
              const lw = Math.min(120, lh * (logo.width / logo.height));
              ctx.imageSmoothingEnabled = true;
              ctx.drawImage(logo, margem, y, lw, lh);
          }
          ctx.fillStyle = '#0d47a1';
          ctx.font = '700 30px Arial';
          const nomeX = margem + (logo ? 140 : 0);
          y += _quebrarTexto(ctx, nota.empresa.nome, largura - nomeX - margem).reduce((acc, linha, i) => {
              ctx.fillText(linha, nomeX, y + i * 36);
              return acc;
          }, 0) || 36;
          const linhasNome = _quebrarTexto(ctx, nota.empresa.nome, largura - nomeX - margem);
          y = 28 + Math.max(logo ? 96 : 0, linhasNome.length * 36);
          ctx.fillStyle = '#111111';
          ctx.font = '700 22px Arial';
          [nota.empresa.end, nota.empresa.tel, nota.empresa.cnpj ? 'CNPJ: ' + nota.empresa.cnpj : ''].forEach(texto => {
              if (!texto) return;
              _quebrarTexto(ctx, texto, util).forEach(linha => {
                  ctx.fillText(linha, margem, y);
                  y += 30;
              });
          });
          y += 8;
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(margem, y);
          ctx.lineTo(largura - margem, y);
          ctx.stroke();
          y += 18;
          ctx.fillStyle = '#000000';
          ctx.font = '700 34px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(nota.titulo, largura / 2, y);
          ctx.textAlign = 'left';
          y += 52;
          ctx.font = '700 28px Arial';
          ctx.fillText('CLIENTE: ' + nota.cliente, margem, y);
          y += 42;
          if (nota.documento) {
              ctx.fillText('CPF/CNPJ: ' + nota.documento, margem, y);
              y += 42;
          }
          ctx.fillStyle = '#d9d9d9';
          ctx.fillRect(margem, y, util, 46);
          ctx.fillStyle = '#000000';
          ctx.font = '700 26px Arial';
          ctx.fillText('ITEM', margem + 12, y + 10);
          ctx.textAlign = 'center';
          ctx.fillText('QTD', largura - margem - 170, y + 10);
          ctx.textAlign = 'right';
          ctx.fillText('VALOR', largura - margem - 12, y + 10);
          ctx.textAlign = 'left';
          y += 54;
          ctx.font = '700 ' + fonte + 'px Arial';
          nota.itens.forEach(item => {
              const linhas = _quebrarTexto(ctx, item.desc, util - 280);
              const topo = y;
              linhas.forEach(linha => {
                  ctx.fillText(linha, margem + 8, y);
                  y += passo;
              });
              ctx.textAlign = 'center';
              ctx.fillText(String(item.qtd), largura - margem - 170, topo);
              ctx.textAlign = 'right';
              ctx.fillText(item.valor, largura - margem - 8, topo);
              ctx.textAlign = 'left';
              ctx.strokeStyle = '#222222';
              ctx.lineWidth = 2;
              ctx.setLineDash([8, 6]);
              ctx.beginPath();
              ctx.moveTo(margem, y - 8);
              ctx.lineTo(largura - margem, y - 8);
              ctx.stroke();
              ctx.setLineDash([]);
              y += 6;
          });
          y += 16;
          const totais = [
              ['TOTAL:', nota.total, '#0000aa'],
              ['PAGO:', nota.pago, '#008000'],
              ['SALDO DEVEDOR:', nota.saldo, '#cc0000']
          ];
          ctx.font = '700 34px Arial';
          totais.forEach(par => {
              ctx.fillStyle = par[2];
              ctx.textAlign = 'right';
              ctx.fillText(par[0] + '  ' + par[1], largura - margem, y);
              y += 48;
          });
          y += 24;
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(largura / 2 - 180, y);
          ctx.lineTo(largura / 2 + 180, y);
          ctx.stroke();
          ctx.fillStyle = '#000000';
          ctx.textAlign = 'center';
          ctx.font = '700 24px Arial';
          ctx.fillText('Assinatura', largura / 2, y + 10);
          ctx.textAlign = 'left';
          return canvas;
      });
  }

  window.onafterprint = function() {
      // Mantém o preview aberto para o usuário poder salvar PDF/JPEG após imprimir
  };

  function fecharImpressao() {
      document.getElementById('printOverlay').style.display = 'none';
      document.getElementById('printContent').innerHTML = ''; 
  }

  function _obterAreaImpressao() {
      return document.querySelector('#printContent .print-documento')
          || document.querySelector('#printContent .print-area-container')
          || document.getElementById('printContent');
  }

  function _nomeArquivoImpressao(ext) {
      const base = window._ultimoPrintNome || 'extrato';
      const data = new Date().toISOString().slice(0, 10);
      return `extrato_${base}_${data}.${ext}`;
  }

  function _opcoesCapturaNota(area) {
      const nota = area.classList && area.classList.contains('print-documento') ? area : area.querySelector('.print-documento');
      const cupom = nota && nota.getAttribute('data-tipo') === 'cupom';
      return {
          scale: 3,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
          letterRendering: false,
          windowWidth: 1280,
          onclone: function (doc) {
              const clone = doc.querySelector('.print-documento');
              const caixa = doc.querySelector('.print-area-container');
              if (caixa) {
                  caixa.style.maxWidth = 'none';
                  caixa.style.width = 'auto';
              }
              if (clone) {
                  clone.style.width = cupom ? '420px' : '1100px';
                  clone.style.maxWidth = clone.style.width;
                  clone.style.margin = '0';
                  clone.style.color = '#000';
              }
              const estilo = doc.createElement('style');
              estilo.textContent = '.print-documento,.print-documento *{font-family:Arial,sans-serif !important;font-weight:700 !important;-webkit-font-smoothing:auto !important}.print-documento *{font-size:22px !important}.main-table th,.main-table td{font-size:22px !important;color:#000 !important}.totals-table td{font-size:28px !important}.title-lg{font-size:30px !important;color:#000 !important}.label{font-size:22px !important}';
              doc.head.appendChild(estilo);
          }
      };
  }

  function _capturarNotaHd(rapida) {
      const area = _obterAreaImpressao();
      if (!area || !area.innerHTML.trim()) return Promise.reject(new Error('Nenhum extrato aberto.'));
      if (typeof html2canvas === 'undefined') return Promise.reject(new Error('Biblioteca de imagem indisponível.'));
      return html2canvas(area, _opcoesCapturaNota(area)).then(canvas => {
          canvas = recortarFundoBrancoCanvas(canvas, 20);
          return rapida ? canvas : _reforcarNitidez(canvas);
      });
  }

  function _reforcarNitidez(canvas) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h || w * h > 28000000) return canvas;
      const img = ctx.getImageData(0, 0, w, h);
      const s = img.data;
      const out = ctx.createImageData(w, h);
      const d = out.data;
      d.set(s);
      for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
              const i = (y * w + x) * 4;
              for (let c = 0; c < 3; c++) {
                  const media = (s[i - 4 + c] + s[i + 4 + c] + s[i - w * 4 + c] + s[i + w * 4 + c]) / 4;
                  let v = s[i + c] + (s[i + c] - media) * 0.55;
                  if (v < 0) v = 0;
                  else if (v > 255) v = 255;
                  d[i + c] = v;
              }
          }
      }
      ctx.putImageData(out, 0, 0);
      return canvas;
  }

  function _fatiarNota(canvas) {
      const alturaPagina = Math.max(1, Math.floor(canvas.width * (281 / 194)));
      const fatias = [];
      for (let y = 0; y < canvas.height; y += alturaPagina) {
          const h = Math.min(alturaPagina, canvas.height - y);
          const parte = document.createElement('canvas');
          parte.width = canvas.width;
          parte.height = h;
          const ctx = parte.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, parte.width, parte.height);
          ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
          fatias.push(parte.toDataURL('image/jpeg', 0.97));
      }
      return fatias;
  }

  function _imprimirCanvasNota(canvas) {
      const urls = _fatiarNota(canvas);
      let frame = document.getElementById('frame-nota-hd');
      if (!frame) {
          frame = document.createElement('iframe');
          frame.id = 'frame-nota-hd';
          frame.setAttribute('aria-hidden', 'true');
          frame.style.cssText = 'position:fixed;width:0;height:0;border:0;left:0;top:0';
          document.body.appendChild(frame);
      }
      const doc = frame.contentWindow.document;
      const imagens = urls.map(url => '<img src="' + url + '">').join('');
      doc.open();
      doc.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Notinha</title><style>@page{size:A4;margin:8mm}html,body{margin:0;padding:0;background:#fff}img{width:100%;height:auto;display:block;page-break-after:always}img:last-child{page-break-after:auto}</style></head><body>' + imagens + '</body></html>');
      doc.close();
      const disparar = function () {
          frame.contentWindow.focus();
          frame.contentWindow.print();
      };
      const imgs = doc.images;
      if (!imgs.length || imgs[imgs.length - 1].complete) disparar();
      else imgs[imgs.length - 1].onload = disparar;
  }

  function imprimirNotaHd() {
      const area = _obterAreaImpressao();
      if (!area || !area.innerHTML.trim()) {
          return Swal.fire('Aviso', 'Nenhum extrato aberto para imprimir.', 'warning');
      }
      Swal.fire({ title: 'Gerando impressão...', text: 'A notinha sai nítida, em HD.', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      _capturarNotaHd().then(canvas => {
          _imprimirCanvasNota(canvas);
          Swal.close();
      }).catch(err => {
          Swal.fire('Erro', 'Não foi possível imprimir: ' + err.message, 'error');
      });
  }

  function _avisoPrintNota(texto) {
      let el = document.getElementById('aviso-print-nota');
      if (!el) {
          el = document.createElement('div');
          el.id = 'aviso-print-nota';
          el.style.cssText = 'position:fixed;top:62px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:8px 14px;border-radius:8px;z-index:100002;font:700 14px Arial,sans-serif';
          document.body.appendChild(el);
      }
      el.textContent = texto;
      el.style.display = 'block';
      clearTimeout(_avisoPrintNota._t);
      _avisoPrintNota._t = setTimeout(() => { el.style.display = 'none'; }, 2200);
  }

  let _notaCanvas = null;
  let _notaUrlPreview = '';
  let _notaBox = { x: 0, y: 0, w: 0, h: 0 };
  let _notaDrag = null;

  function _montarRecorteNota() {
      if (document.getElementById('recorte-nota')) return;
      const el = document.createElement('div');
      el.id = 'recorte-nota';
      el.innerHTML = '<div class="recorte-nota-painel"><p>Arraste a moldura até o tamanho que quer enviar. Depois copie e cole com Ctrl+V.</p><div class="recorte-nota-viewport"><div class="recorte-nota-stage" id="recorte-nota-stage"><img id="recorte-nota-img" alt="Notinha"><div class="recorte-nota-box" id="recorte-nota-box"><span data-handle="nw"></span><span data-handle="n"></span><span data-handle="ne"></span><span data-handle="e"></span><span data-handle="se"></span><span data-handle="s"></span><span data-handle="sw"></span><span data-handle="w"></span></div></div></div><div class="recorte-nota-acoes"><button type="button" id="recorte-nota-copiar">Copiar este tamanho</button><button type="button" id="recorte-nota-inteira">Copiar inteira</button><button type="button" id="recorte-nota-cancelar">Cancelar</button></div></div>';
      document.body.appendChild(el);
      const stage = document.getElementById('recorte-nota-stage');
      stage.addEventListener('pointerdown', _iniciarArrasteNota);
      window.addEventListener('pointermove', _moverArrasteNota);
      window.addEventListener('pointerup', () => { _notaDrag = null; });
      document.getElementById('recorte-nota-copiar').addEventListener('click', () => _copiarRecorteNota(false));
      document.getElementById('recorte-nota-inteira').addEventListener('click', () => _copiarRecorteNota(true));
      document.getElementById('recorte-nota-cancelar').addEventListener('click', _fecharRecorteNota);
  }

  function _aplicarBoxNota() {
      const box = document.getElementById('recorte-nota-box');
      box.style.left = _notaBox.x + 'px';
      box.style.top = _notaBox.y + 'px';
      box.style.width = _notaBox.w + 'px';
      box.style.height = _notaBox.h + 'px';
  }

  function _limitarBoxNota(box) {
      const img = document.getElementById('recorte-nota-img');
      const maxW = img.clientWidth || 1;
      const maxH = img.clientHeight || 1;
      const min = 36;
      const limitado = { x: box.x, y: box.y, w: Math.max(min, box.w), h: Math.max(min, box.h) };
      if (limitado.x < 0) limitado.x = 0;
      if (limitado.y < 0) limitado.y = 0;
      if (limitado.x + limitado.w > maxW) limitado.w = maxW - limitado.x;
      if (limitado.y + limitado.h > maxH) limitado.h = maxH - limitado.y;
      limitado.w = Math.max(min, limitado.w);
      limitado.h = Math.max(min, limitado.h);
      return limitado;
  }

  function _iniciarArrasteNota(evento) {
      const handleEl = evento.target.closest('[data-handle]');
      const naCaixa = evento.target.closest('#recorte-nota-box');
      if (!handleEl && !naCaixa) return;
      evento.preventDefault();
      _notaDrag = {
          handle: handleEl ? handleEl.getAttribute('data-handle') : 'move',
          startX: evento.clientX,
          startY: evento.clientY,
          startBox: { x: _notaBox.x, y: _notaBox.y, w: _notaBox.w, h: _notaBox.h }
      };
  }

  function _moverArrasteNota(evento) {
      if (!_notaDrag) return;
      const dx = evento.clientX - _notaDrag.startX;
      const dy = evento.clientY - _notaDrag.startY;
      const s = _notaDrag.startBox;
      const h = _notaDrag.handle;
      const novo = { x: s.x, y: s.y, w: s.w, h: s.h };
      if (h === 'move') {
          novo.x = s.x + dx;
          novo.y = s.y + dy;
      } else {
          if (h.indexOf('e') !== -1) novo.w = s.w + dx;
          if (h.indexOf('s') !== -1) novo.h = s.h + dy;
          if (h.indexOf('w') !== -1) { novo.x = s.x + dx; novo.w = s.w - dx; }
          if (h.indexOf('n') !== -1) { novo.y = s.y + dy; novo.h = s.h - dy; }
      }
      _notaBox = _limitarBoxNota(novo);
      _aplicarBoxNota();
  }

  function _fecharRecorteNota() {
      const modal = document.getElementById('recorte-nota');
      if (modal) modal.style.display = 'none';
      _notaDrag = null;
  }

  function _canvasDoRecorte(inteira) {
      const img = document.getElementById('recorte-nota-img');
      const stage = document.getElementById('recorte-nota-stage');
      const imgRect = img.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const escalaX = _notaCanvas.width / imgRect.width;
      const escalaY = _notaCanvas.height / imgRect.height;
      let sx = 0;
      let sy = 0;
      let sw = _notaCanvas.width;
      let sh = _notaCanvas.height;
      if (!inteira) {
          sx = Math.round((_notaBox.x - (imgRect.left - stageRect.left)) * escalaX);
          sy = Math.round((_notaBox.y - (imgRect.top - stageRect.top)) * escalaY);
          sw = Math.round(_notaBox.w * escalaX);
          sh = Math.round(_notaBox.h * escalaY);
      }
      sx = Math.max(0, Math.min(sx, _notaCanvas.width - 1));
      sy = Math.max(0, Math.min(sy, _notaCanvas.height - 1));
      sw = Math.max(1, Math.min(sw, _notaCanvas.width - sx));
      sh = Math.max(1, Math.min(sh, _notaCanvas.height - sy));
      const saida = document.createElement('canvas');
      saida.width = sw;
      saida.height = sh;
      try {
          const origem = _notaCanvas.getContext('2d', { willReadFrequently: true });
          const dados = origem.getImageData(sx, sy, sw, sh);
          saida.getContext('2d').putImageData(dados, 0, 0);
      } catch (erro) {
          const ctx = saida.getContext('2d');
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(_notaCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
      }
      return saida;
  }

  function _copiarRecorteNota(inteira) {
      if (!_notaCanvas || !navigator.clipboard || !window.ClipboardItem) {
          _avisoPrintNota('Não foi possível copiar esta imagem');
          return;
      }
      const canvas = _canvasDoRecorte(inteira);
      canvas.toBlob(blob => {
          if (!blob) return _avisoPrintNota('Não foi possível copiar esta imagem');
          navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => {
              _fecharRecorteNota();
              _avisoPrintNota('Copiado no tamanho escolhido. Cole com Ctrl+V');
          }).catch(() => {
              _avisoPrintNota('O navegador bloqueou a cópia. Clique em Copiar de novo');
          });
      }, 'image/png');
  }

  function _abrirRecorteNota(canvas) {
      _montarRecorteNota();
      _notaCanvas = canvas;
      const img = document.getElementById('recorte-nota-img');
      document.getElementById('recorte-nota').style.display = 'flex';
      canvas.toBlob(blob => {
          if (_notaUrlPreview) URL.revokeObjectURL(_notaUrlPreview);
          _notaUrlPreview = URL.createObjectURL(blob);
          img.onload = () => {
              requestAnimationFrame(() => {
                  _notaBox = { x: 0, y: 0, w: img.clientWidth, h: img.clientHeight };
                  _aplicarBoxNota();
              });
          };
          img.src = _notaUrlPreview;
      }, 'image/png');
  }

  function abrirRecorteDaNota() {
      const area = _obterAreaImpressao();
      if (!area || !area.innerHTML.trim()) {
          return Swal.fire('Aviso', 'Nenhum extrato aberto para recortar.', 'warning');
      }
      _avisoPrintNota('Preparando a notinha para você recortar...');
      const origem = window._notaAtual ? _desenharNotaNitida() : _capturarNotaHd(true);
      origem.then(canvas => {
          _abrirRecorteNota(canvas);
      }).catch(err => {
          _avisoPrintNota('Não foi possível preparar a notinha');
          console.error(err);
      });
  }

  let _printNotaAndamento = false;
  document.addEventListener('keydown', function (evento) {
      if (evento.key !== 'PrintScreen') return;
      const overlay = document.getElementById('printOverlay');
      if (!overlay || overlay.style.display !== 'block') return;
      if (_printNotaAndamento) return;
      _printNotaAndamento = true;
      _avisoPrintNota('Preparando a notinha para você recortar...');
      const origem = window._notaAtual ? _desenharNotaNitida() : _capturarNotaHd(true);
      origem.then(canvas => {
          _abrirRecorteNota(canvas);
      }).catch(() => {
          _avisoPrintNota('Não foi possível preparar a notinha');
      }).finally(() => {
          _printNotaAndamento = false;
      });
  });

  function salvarImpressaoJPEG() {
      const area = _obterAreaImpressao();
      if (!area || !area.innerHTML.trim()) {
          return Swal.fire('Aviso', 'Nenhum extrato aberto para salvar.', 'warning');
      }
      Swal.fire({ title: 'Gerando JPEG...', text: 'Aguarde, gerando em alta qualidade...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      setTimeout(() => {
          _capturarNotaHd().then(canvas => {
              const cupom = recortarFundoBrancoCanvas(canvas, 28);
              canvasParaJpegBlob(cupom, blob => {
                  const link = document.createElement('a');
                  link.download = _nomeArquivoImpressao('jpg');
                  link.href = URL.createObjectURL(blob);
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
                  Swal.fire('Pronto!', 'Notinha salva em HD, com a letra nítida.', 'success');
              });
          }).catch(err => {
              Swal.fire('Erro', 'Não foi possível gerar o JPEG: ' + err.message, 'error');
          });
      }, 200);
  }

  function salvarImpressaoPDF() {
      const area = _obterAreaImpressao();
      if (!area || !area.innerHTML.trim()) {
          return Swal.fire('Aviso', 'Nenhum extrato aberto para salvar.', 'warning');
      }
      if (!window.jspdf || !window.jspdf.jsPDF) {
          return Swal.fire('Erro', 'Biblioteca de PDF não carregou. Verifique a internet e atualize a página.', 'error');
      }
      Swal.fire({ title: 'Gerando PDF...', text: 'Aguarde, gerando em alta qualidade...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      setTimeout(() => {
          _capturarNotaHd().then(canvas => {
              const imgData = canvasParaJpegDataUrl(canvas);
              const { jsPDF } = window.jspdf;
              const pdf = new jsPDF('p', 'mm', 'a4');
              const pageWidth = pdf.internal.pageSize.getWidth();
              const pageHeight = pdf.internal.pageSize.getHeight();
              const margin = 8;
              const imgWidth = pageWidth - (margin * 2);
              const imgHeight = (canvas.height * imgWidth) / canvas.width;
              let heightLeft = imgHeight;
              let position = margin;

              pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight, undefined, 'NONE');
              heightLeft -= (pageHeight - margin);

              while (heightLeft > 0) {
                  position = margin - (imgHeight - heightLeft);
                  pdf.addPage();
                  pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight, undefined, 'NONE');
                  heightLeft -= (pageHeight - margin);
              }

              pdf.save(_nomeArquivoImpressao('pdf'));
              Swal.fire('Pronto!', 'PDF salvo no seu dispositivo.', 'success');
          }).catch(err => {
              Swal.fire('Erro', 'Não foi possível gerar o PDF: ' + err.message, 'error');
          });
      }, 200);
  }


  function gerarRelatorioGeral() {
    const logoHtml = logoBase64 ? `<img src="${logoBase64}" style="max-height:50px; margin-right:15px;">` : '';
    let headerLayout = `
        <div style="display:flex; align-items:center; border-bottom:2px solid #000; padding-bottom:10px; margin-bottom:20px;">
            ${logoHtml}
            <div style="text-align:left;">
                <div style="font-size:18px; font-weight:900;">${empDados.nome}</div>
                <div style="font-size:12px;">${empDados.end} | ${empDados.tel}</div>
            </div>
        </div>
    `;

    let totalGeralVendido = 0; let totalGeralRecebido = 0; let totalGeralDevedor = 0;

    let linhasTabela = clientes.map(c => {
        let t = c.itens.reduce((acc, i) => acc + (Number(i.valor)||0), 0);
        let p = c.itens.reduce((acc, i) => acc + (Number(i.pagoValor)||0), 0);
        let d = t - p;
        if (t === 0) return ''; 
        totalGeralVendido += t; totalGeralRecebido += p; totalGeralDevedor += d;
        let corDevedor = d > 0 ? 'red' : '#333';
        
        return `<tr>
            <td style="text-align:left; padding:5px; border-bottom:1px solid #ddd;">${c.nome.toUpperCase()}</td>
            <td style="text-align:right; padding:5px; border-bottom:1px solid #ddd;">${formatarMoeda(t)}</td>
            <td style="text-align:right; padding:5px; border-bottom:1px solid #ddd; color:green;">${formatarMoeda(p)}</td>
            <td style="text-align:right; padding:5px; border-bottom:1px solid #ddd; color:${corDevedor}; font-weight:bold;">${formatarMoeda(d)}</td>
        </tr>`;
    }).join('');

    let html = `
    <style>
        body { background: #fff; font-family: Arial, sans-serif; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background: #eee; text-align: right; padding: 8px; border-bottom: 2px solid #000; }
        th:first-child { text-align: left; }
        .totais { margin-top: 20px; font-size: 14px; font-weight: bold; text-align: right; }
    </style>
    <div style="padding:20px;">
        ${headerLayout}
        <h2 style="text-align:center; margin-bottom:20px;">BALANÇO GERAL DE CLIENTES</h2>
        <table>
            <thead><tr><th>CLIENTE</th><th>TOTAL COMPRADO</th><th>TOTAL PAGO</th><th>SALDO A RECEBER</th></tr></thead>
            <tbody>${linhasTabela}</tbody>
        </table>
        <div class="totais">
            <p>TOTAL VENDIDO: ${formatarMoeda(totalGeralVendido)}</p>
            <p style="color:green">TOTAL RECEBIDO: ${formatarMoeda(totalGeralRecebido)}</p>
            <p style="color:red; font-size:18px;">TOTAL A RECEBER NA RUA: ${formatarMoeda(totalGeralDevedor)}</p>
        </div>
        <br><br><p style="text-align:center; font-size:10px; color:#aaa">Gerado em: ${new Date().toLocaleString()}</p>
    </div>
    `;

    document.getElementById('printContent').innerHTML = html;
    document.getElementById('printOverlay').style.display = 'block';
    window._ultimoPrintNome = 'balanco_geral';
  }

