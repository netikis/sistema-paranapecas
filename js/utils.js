'use strict';
/* Parana Pecas — utils + toast desfazer + formatacao */

  function mostrarToastUndo() {
      let toast = document.getElementById('undoToast');
      toast.style.display = 'flex';
      if(undoTimeout) clearTimeout(undoTimeout);
      // Fica na tela só por 5 segundos para não atrapalhar, mas o backup CONTINUA salvo na memória
      undoTimeout = setTimeout(() => { document.getElementById('undoToast').style.display = 'none'; }, 5000); 
  }

  function fecharToastUndo() {
      document.getElementById('undoToast').style.display = 'none';
      // Removido o bloqueio das variáveis aqui, para que o botão fixo da barra funcione sempre.
  }

  // Função Desfazer Inteligente
  function desfazerExclusao(idContexto = null) {
      let alvo = idContexto || backupClienteId;

      if(backupClienteId && backupItens && backupClienteId === alvo) {
          db.collection("clientes").doc(backupClienteId).update({ itens: backupItens }).then(() => {
              Swal.fire({icon: 'success', title: 'Restaurado!', text: 'Os itens voltaram para a lista.', toast: true, position: 'top-end', timer: 2000, showConfirmButton: false});
              document.getElementById('undoToast').style.display = 'none';
              // Limpa a lixeira após restaurar
              backupClienteId = null;
              backupItens = null;
          });
      } else {
          Swal.fire('Aviso', 'Não há exclusões recentes para desfazer neste cliente.', 'info');
      }
  }


function formatarMoeda(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
function formatarDataBR(i){if(!i)return'';let p=i.split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:i;}
function toggleAll(id,s){document.querySelectorAll('.sel-'+id).forEach(function(c){c.checked=s.checked;});}
function aplicarLogo(){if(logoBase64){document.getElementById('logoLeft').src=logoBase64;document.getElementById('logoRight').src=logoBase64;document.getElementById('logoLogin').src=logoBase64;document.getElementById('logoLogin').style.display='inline-block';}}
function atualizarDashboard(){var t=0,r=0;clientes.forEach(function(c){c.itens.forEach(function(i){t+=(Number(i.valor)||0);r+=(Number(i.pagoValor)||0);});});document.getElementById('dashTotal').innerText=formatarMoeda(t);document.getElementById('dashRecebido').innerText=formatarMoeda(r);document.getElementById('dashDevedor').innerText=formatarMoeda(t-r);}

/** Exportação JPEG/PDF — largura HD para o texto continuar legível no computador */
var EXPORT_JPEG_QUALITY = 0.97;
var EXPORT_LARGURA_HD = 2800;

function escalaExportacaoHd(largura, altura) {
  var escala = 4;
  if (largura > 0) {
    escala = Math.round(EXPORT_LARGURA_HD / largura);
  }
  if (escala < 3) escala = 3;
  if (escala > 6) escala = 6;
  var maxPixels = 24000000;
  while (escala > 2 && largura > 0 && altura > 0 && (largura * escala) * (altura * escala) > maxPixels) {
    escala -= 1;
  }
  return escala;
}

function opcoesHtml2CanvasAltaQualidade(el, hd) {
  var rect = el.getBoundingClientRect();
  var w = Math.ceil(Math.max(el.scrollWidth || 0, rect.width || 0, el.offsetWidth || 0));
  var h = Math.ceil(Math.max(el.scrollHeight || 0, rect.height || 0, el.offsetHeight || 0));
  var escala = hd === false ? 3 : escalaExportacaoHd(w, h);
  return {
    scale: escala,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    letterRendering: true,
    width: w,
    height: h,
    windowWidth: Math.max(w, 900),
    windowHeight: h,
    scrollX: 0,
    scrollY: 0
  };
}

function canvasParaJpegDataUrl(canvas) {
  return canvas.toDataURL('image/jpeg', EXPORT_JPEG_QUALITY);
}

function canvasParaJpegBlob(canvas, callback) {
  canvas.toBlob(callback, 'image/jpeg', EXPORT_JPEG_QUALITY);
}

function recortarFundoBrancoCanvas(canvas, padding) {
  padding = padding == null ? 24 : padding;
  var ctx = canvas.getContext('2d');
  var w = canvas.width;
  var h = canvas.height;
  if (!w || !h) return canvas;
  var data = ctx.getImageData(0, 0, w, h).data;
  var top = h;
  var left = w;
  var right = 0;
  var bottom = 0;
  var limite = 248;
  for (var y = 0; y < h; y++) {
    for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4;
      var r = data[i];
      var g = data[i + 1];
      var b = data[i + 2];
      var a = data[i + 3];
      if (a > 10 && (r < limite || g < limite || b < limite)) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < left || bottom < top) return canvas;
  left = Math.max(0, left - padding);
  top = Math.max(0, top - padding);
  right = Math.min(w - 1, right + padding);
  bottom = Math.min(h - 1, bottom + padding);
  var cw = right - left + 1;
  var ch = bottom - top + 1;
  if (cw >= w - 4 && ch >= h - 4) return canvas;
  var recorte = document.createElement('canvas');
  recorte.width = cw;
  recorte.height = ch;
  recorte.getContext('2d').drawImage(canvas, left, top, cw, ch, 0, 0, cw, ch);
  return recorte;
}

