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

const RUSSIAN = [
  { ch: 'А', name: 'а' },
  { ch: 'Б', name: 'бэ' },
  { ch: 'В', name: 'вэ' },
  { ch: 'Г', name: 'гэ' },
  { ch: 'Д', name: 'дэ' },
  { ch: 'Е', name: 'е' },
  { ch: 'Ё', name: 'ё' },
  { ch: 'Ж', name: 'жэ' },
  { ch: 'З', name: 'зэ' },
  { ch: 'И', name: 'и' },
  { ch: 'Й', name: 'и краткое' },
  { ch: 'К', name: 'ка' },
  { ch: 'Л', name: 'эль' },
  { ch: 'М', name: 'эм' },
  { ch: 'Н', name: 'эн' },
  { ch: 'О', name: 'о' },
  { ch: 'П', name: 'пэ' },
  { ch: 'Р', name: 'эр' },
  { ch: 'С', name: 'эс' },
  { ch: 'Т', name: 'тэ' },
  { ch: 'У', name: 'у' },
  { ch: 'Ф', name: 'эф' },
  { ch: 'Х', name: 'ха' },
  { ch: 'Ц', name: 'цэ' },
  { ch: 'Ч', name: 'че' },
  { ch: 'Ш', name: 'ша' },
  { ch: 'Щ', name: 'ща' },
  { ch: 'Ъ', name: 'твёрдый знак' },
  { ch: 'Ы', name: 'ы' },
  { ch: 'Ь', name: 'мягкий знак' },
  { ch: 'Э', name: 'э' },
  { ch: 'Ю', name: 'ю' },
  { ch: 'Я', name: 'я' }
];

const AR_DIGIT = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const AR_NUM_NAMES = [
  'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة',
  'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر',
  'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر', 'عشرون'
];
const EN_NUM_NAMES = [
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
  'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'
];

function toArabicDigits(n) {
  return String(n).replace(/[0-9]/g, (d) => AR_DIGIT[d]);
}

const NUMBERS_AR = [];
const NUMBERS_EN = [];
for (let n = 1; n <= 20; n++) {
  NUMBERS_AR.push({ ch: toArabicDigits(n), name: AR_NUM_NAMES[n - 1] });
  NUMBERS_EN.push({ ch: String(n), name: EN_NUM_NAMES[n - 1] });
}

const state = {
  alphabet: 'ar',
  englishCase: 'upper',
  printWhat: 'one',
  style: 'outline',
  box: 'dashed',
  showName: false,
  size: 300,
  margin: 4,
  selected: 0
};

let printableMono = null;
const printer = new CatPrinter();
let printing = false;

const $ = (id) => document.getElementById(id);

function letters() {
  if (state.alphabet === 'ar') return ARABIC;
  if (state.alphabet === 'ru') return RUSSIAN;
  if (state.alphabet === 'num-ar') return NUMBERS_AR;
  if (state.alphabet === 'num-en') return NUMBERS_EN;
  return state.englishCase === 'lower' ? ENGLISH_LOWER : ENGLISH_UPPER;
}

function usesArabicFont() {
  return state.alphabet === 'ar' || state.alphabet === 'num-ar';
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
  return '"Noto Sans", "Segoe UI", Arial, sans-serif';
}

function currentFont() {
  return usesArabicFont() ? arabicFont() : latinFont();
}

function fittedSize(ctx, ch, fontFamily) {
  let size = state.size;
  ctx.font = 'bold ' + size + 'px ' + fontFamily;
  let b = glyphBounds(ctx, ch);
  const maxW = PAPER_WIDTH - Math.max(12, state.margin * 2) - 8;
  if (b.w > maxW && b.w > 0) {
    size = Math.max(80, Math.floor(size * maxW / b.w));
    ctx.font = 'bold ' + size + 'px ' + fontFamily;
  }
  return size;
}

function drawBox(ctx, x, y, w, h, style) {
  ctx.save();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  if (style === 'dashed') ctx.setLineDash([10, 8]);
  if (style !== 'none') ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function glyphBounds(ctx, ch) {
  const m = ctx.measureText(ch);
  const left = m.actualBoundingBoxLeft || m.width / 2;
  const right = m.actualBoundingBoxRight || m.width / 2;
  const top = m.actualBoundingBoxAscent || state.size * 0.85;
  const bot = m.actualBoundingBoxDescent || state.size * 0.2;
  return { left, right, top, bot, h: top + bot, w: left + right };
}

function needsHighTop(ch) {
  if (state.alphabet === 'ar') return ch === 'أ' || ch === 'ا' || ch === 'إ' || ch === 'آ';
  return true;
}

function extraTopPad(ch, size) {
  if (!needsHighTop(ch)) return 0;
  return Math.max(20, Math.round(size * 0.18));
}

function paintGlyph(ctx, ch, x, y, size) {
  if (state.style === 'fill') {
    ctx.fillText(ch, x, y);
  } else {
    ctx.lineWidth = Math.max(5, Math.round(size / 22));
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeText(ch, x, y);
  }
}

function drawLetter(ctx, item, y, cellH, fontFamily) {
  const edge = Math.max(2, state.margin);
  const boxW = PAPER_WIDTH - edge * 2;
  drawBox(ctx, edge, y, boxW, cellH, state.box);

  ctx.save();
  ctx.fillStyle = '#000';
  ctx.strokeStyle = '#000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const size = fittedSize(ctx, item.ch, fontFamily);
  ctx.font = 'bold ' + size + 'px ' + fontFamily;
  const b = glyphBounds(ctx, item.ch);
  const stroke = state.style === 'fill' ? 0 : Math.max(5, Math.round(size / 22));
  const topExtra = extraTopPad(item.ch, size);
  const cx = PAPER_WIDTH / 2;
  const glyphTop = y + state.margin + topExtra + stroke / 2;
  const baseline = glyphTop + b.top;
  paintGlyph(ctx, item.ch, cx, baseline, size);
  ctx.restore();

  if (state.showName) {
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const nameSize = item.name.length > 8 ? 18 : 22;
    ctx.font = nameSize + 'px ' + fontFamily;
    ctx.fillText(item.name, PAPER_WIDTH / 2, y + cellH - Math.max(12, state.margin + 8));
    ctx.restore();
  }
}

function cellHeightFor(ctx, item, fontFamily) {
  const size = fittedSize(ctx, item.ch, fontFamily);
  const b = glyphBounds(ctx, item.ch);
  const stroke = state.style === 'fill' ? 0 : Math.max(5, Math.round(size / 22));
  return Math.ceil(b.h + stroke + state.margin * 2 + extraTopPad(item.ch, size) + (state.showName ? 28 : 0));
}

function render() {
  const items = currentSet();
  const fontFamily = currentFont();
  const canvas = $('preview');
  const measure = canvas.getContext('2d');
  const cells = items.map((item) => cellHeightFor(measure, item, fontFamily));
  const gap = state.margin;
  const topPad = state.margin;
  const height = Math.max(48, topPad + cells.reduce((sum, h) => sum + h + gap, 0));
  canvas.width = PAPER_WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, PAPER_WIDTH, height);

  let y = topPad;
  items.forEach((item, i) => {
    drawLetter(ctx, item, y, cells[i], fontFamily);
    y += cells[i] + gap;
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
    btn.className = 'letter-btn' + (usesArabicFont() ? '' : ' en');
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
    $('btn-print-one').textContent = v.indexOf('num') === 0 ? 'الرقم المختار فقط' : 'الحرف المختار فقط';
    $('btn-print-all').textContent = v.indexOf('num') === 0 ? 'كل الأرقام بالترتيب' : 'كل الحروف حرفاً حرفاً';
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
  $('margin').addEventListener('input', (e) => {
    state.margin = parseInt(e.target.value, 10);
    $('margin-out').textContent = state.margin;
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
