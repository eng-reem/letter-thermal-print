'use strict';

const PAPER_WIDTH = 384;
const ARABIC = [
  { ch: 'أ', name: 'ألف' },
  { ch: 'ب', name: 'باء' },
  { ch: 'ت', name: 'تاء' },
  { ch: 'ث', name: 'ثاء' },
  { ch: 'ج', name: 'جيم' },
  { ch: 'ح', name: 'حاء' },
  { ch: 'خ', name: 'خاء' },
  { ch: 'د', name: 'دال' },
  { ch: 'ذ', name: 'ذال' },
  { ch: 'ر', name: 'راء' },
  { ch: 'ز', name: 'زاي' },
  { ch: 'س', name: 'سين' },
  { ch: 'ش', name: 'شين' },
  { ch: 'ص', name: 'صاد' },
  { ch: 'ض', name: 'ضاد' },
  { ch: 'ط', name: 'طاء' },
  { ch: 'ظ', name: 'ظاء' },
  { ch: 'ع', name: 'عين' },
  { ch: 'غ', name: 'غين' },
  { ch: 'ف', name: 'فاء' },
  { ch: 'ق', name: 'قاف' },
  { ch: 'ك', name: 'كاف' },
  { ch: 'ل', name: 'لام' },
  { ch: 'م', name: 'ميم' },
  { ch: 'ن', name: 'نون' },
  { ch: 'ه', name: 'هاء' },
  { ch: 'و', name: 'واو' },
  { ch: 'ي', name: 'ياء' }
];

const ENGLISH_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => ({ ch, name: ch }));
const ENGLISH_LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('').map((ch) => ({ ch, name: ch }));

const state = {
  alphabet: 'ar',
  englishCase: 'upper',
  printWhat: 'one',
  style: 'outline',
  box: 'dashed',
  showName: true,
  size: 220,
  selected: 0
};

let printableMono = null;
const printer = new CatPrinter();
let printing = false;

const $ = (id) => document.getElementById(id);

function letters() {
  if (state.alphabet === 'ar') return ARABIC;
  return state.englishCase === 'lower' ? ENGLISH_LOWER : ENGLISH_UPPER;
}

function currentSet() {
  const all = letters();
  if (state.printWhat === 'all') return all;
  return [all[Math.max(0, Math.min(state.selected, all.length - 1))]];
}

function arabicFont() {
  return '"Noto Naskh Arabic", "Segoe UI", Tahoma, Arial, sans-serif';
}

function latinFont() {
  return '"Segoe UI", Arial, sans-serif';
}

function drawBox(ctx, x, y, w, h, style) {
  ctx.save();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  if (style === 'dashed') ctx.setLineDash([10, 8]);
  if (style !== 'none') ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawLetter(ctx, item, y, cellH) {
  const pad = 18;
  const boxW = PAPER_WIDTH - pad * 2;
  const nameH = state.showName ? 48 : 0;
  drawBox(ctx, pad, y, boxW, cellH, state.box);

  const letterY = y + (cellH - nameH) / 2 + state.size * 0.35;
  ctx.save();
  ctx.fillStyle = '#000';
  ctx.strokeStyle = '#000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + state.size + 'px ' + (state.alphabet === 'ar' ? arabicFont() : latinFont());
  const cx = PAPER_WIDTH / 2;
  const cy = y + (cellH - nameH) / 2 + 8;
  if (state.style === 'fill') {
    ctx.fillText(item.ch, cx, cy);
  } else {
    ctx.lineWidth = Math.max(4, Math.round(state.size / 28));
    ctx.lineJoin = 'round';
    ctx.strokeText(item.ch, cx, cy);
  }
  ctx.restore();

  if (state.showName) {
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '28px ' + (state.alphabet === 'ar' ? arabicFont() : latinFont());
    ctx.fillText(item.name, PAPER_WIDTH / 2, y + cellH - 28);
    ctx.restore();
  }
}

function render() {
  const items = currentSet();
  const cellH = Math.round(state.size * 1.55) + (state.showName ? 56 : 24);
  const gap = 16;
  const height = Math.max(64, items.length * (cellH + gap) + 24);
  const canvas = $('preview');
  canvas.width = PAPER_WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, PAPER_WIDTH, height);

  items.forEach((item, i) => {
    drawLetter(ctx, item, 12 + i * (cellH + gap), cellH);
  });

  const image = ctx.getImageData(0, 0, PAPER_WIDTH, height);
  const rgba = new Uint32Array(image.data.buffer);
  printableMono = monoDirect(monoGrayscale(rgba, 0x80, true));
  const preview = new ImageData(new Uint8ClampedArray(monoToRgba(printableMono).buffer), PAPER_WIDTH, height);
  ctx.putImageData(preview, 0, 0);
}

function fillLetterGrid() {
  const wrap = $('letter-grid');
  wrap.innerHTML = '';
  letters().forEach((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'letter-btn' + (state.alphabet === 'en' ? ' en' : '');
    btn.textContent = item.ch;
    if (i === state.selected) btn.classList.add('active');
    btn.addEventListener('click', () => {
      state.selected = i;
      fillLetterGrid();
      render();
    });
    wrap.appendChild(btn);
  });
}

function say(text, kind) {
  const el = $('status');
  el.textContent = text;
  el.className = 'status' + (kind ? ' ' + kind : '');
}

function showProgress(fraction) {
  const wrap = $('progress');
  if (fraction === null) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  $('progress-bar').style.width = Math.round(fraction * 100) + '%';
}

function showConnection() {
  const on = printer.connected;
  $('device-name').textContent = on ? (printer.deviceName || 'طابعة') : 'غير متصلة';
  $('btn-connect').textContent = on ? 'قطع الاتصال' : 'اتصال';
  $('printer-dot').classList.toggle('on', on);
}

function friendlyError(error) {
  const name = (error && error.name) || '';
  const message = (error && error.message) || String(error);
  if (name === 'PrinterAborted') return 'تم الإيقاف.';
  if (name === 'NotFoundError') return 'لم تُختر طابعة. هل هي مشغّلة؟';
  if (name === 'SecurityError' || message.indexOf('web-bluetooth-unavailable') !== -1)
    return 'افتح الصفحة عبر https أو localhost — بلوتوث المتصفح لا يعمل من ملف محلي.';
  if (message.indexOf('no-printer-characteristic') !== -1) return 'الجهاز المختار ليس طابعة حرارية من نوع Cat.';
  if (name === 'NetworkError' || message.indexOf('not-connected') !== -1)
    return 'انقطع الاتصال. أعد تشغيل الطابعة ثم حاول مرة أخرى.';
  return 'حدث خطأ: ' + message;
}

function browserProblem() {
  if (location.protocol === 'file:')
    return 'لا يعمل بلوتوث من ملف مفتوح مباشرة. ارفع المجلد إلى GitHub Pages أو شغّله من localhost.';
  if (!window.isSecureContext)
    return 'Web Bluetooth يحتاج صفحة آمنة (https أو localhost).';
  if (!navigator.bluetooth)
    return 'هذا المتصفح لا يدعم Web Bluetooth. استخدم Chrome أو Edge على الكمبيوتر أو أندرويد. لا يعمل على آيفون/سفاري/فايرفوكس.';
  return '';
}

async function ensureConnected(everything) {
  if (printer.connected) return;
  say('اختر الطابعة…', 'busy');
  await printer.requestDevice(everything);
  say('جارٍ الاتصال…', 'busy');
  await printer.connect();
  showConnection();
}

async function doPrint() {
  if (printing || !printableMono) return;
  if (!CatPrinter.available) {
    say(browserProblem() || 'بلوتوث غير متاح.', 'bad');
    return;
  }
  printing = true;
  $('btn-print').disabled = true;
  $('btn-stop').classList.remove('hidden');
  try {
    await ensureConnected(false);
    say('جارٍ الطباعة…', 'busy');
    showProgress(0);
    await printer.printMono(printableMono, PAPER_WIDTH, $('preview').height, {
      energy: parseInt($('energy').value, 10) * 0x100,
      speed: parseInt($('quality').value, 10),
      dryRun: $('dry-run').checked,
      onProgress: (done, total) => showProgress(done / total)
    });
    say('تمت الطباعة.', 'good');
  } catch (error) {
    say(friendlyError(error), 'bad');
  } finally {
    printing = false;
    $('btn-print').disabled = false;
    $('btn-stop').classList.add('hidden');
    showProgress(null);
    showConnection();
  }
}

async function toggleConnection(everything) {
  if (printer.connected) {
    printer.disconnect();
    showConnection();
    say('تم قطع الاتصال.');
    return;
  }
  try {
    await ensureConnected(everything);
    say('تم الاتصال بـ ' + (printer.deviceName || 'الطابعة'), 'good');
  } catch (error) {
    say(friendlyError(error), 'bad');
    showConnection();
  }
}

function chipGroup(id, key, extra) {
  $(id).addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip || chip.dataset[key] == null) return;
    for (const other of $(id).querySelectorAll('.chip')) other.classList.remove('active');
    chip.classList.add('active');
    extra(chip.dataset[key]);
    fillLetterGrid();
    render();
  });
}

function init() {
  fillLetterGrid();
  chipGroup('alpha-chips', 'alpha', (v) => {
    state.alphabet = v;
    state.selected = 0;
    $('case-row').classList.toggle('hidden', v !== 'en');
  });
  chipGroup('case-chips', 'case', (v) => {
    state.englishCase = v;
    state.selected = 0;
  });
  chipGroup('what-chips', 'what', (v) => { state.printWhat = v; });
  chipGroup('style-chips', 'style', (v) => { state.style = v; });
  chipGroup('box-chips', 'box', (v) => { state.box = v; });
  $('show-name').addEventListener('change', (e) => {
    state.showName = e.target.checked;
    render();
  });
  $('size').addEventListener('input', (e) => {
    state.size = parseInt(e.target.value, 10);
    $('size-out').textContent = state.size;
    render();
  });
  $('btn-print').addEventListener('click', doPrint);
  $('btn-stop').addEventListener('click', () => {
    printer.stop();
    say('جارٍ الإيقاف…', 'busy');
  });
  $('btn-connect').addEventListener('click', () => toggleConnection(false));
  $('btn-connect-any').addEventListener('click', () => toggleConnection(true));
  $('btn-save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'letter.png';
    a.href = $('preview').toDataURL('image/png');
    a.click();
  });
  $('energy').addEventListener('input', (e) => { $('energy-out').textContent = e.target.value; });
  $('quality').addEventListener('input', (e) => { $('quality-out').textContent = e.target.value; });
  printer.onConnectionChange = () => {
    showConnection();
    if (!printer.connected && printing) say('انقطع اتصال الطابعة.', 'bad');
  };
  const problem = browserProblem();
  if (problem) {
    $('browser-warning').textContent = problem;
    $('browser-warning').classList.remove('hidden');
    say(problem, 'bad');
  } else {
    say('جاهز. اختر حرفاً ثم اضغط طباعة.');
  }
  showConnection();
  showProgress(null);
  render();
}

document.addEventListener('DOMContentLoaded', init);
