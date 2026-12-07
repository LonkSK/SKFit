// ============ ПРОПУСК В СПОРТЗАЛ ============
// Штрихкод клубной карточки сканируется камерой один раз и хранится
// на устройстве: при входе в зал достаточно открыть кнопку и показать код
// с экрана сканеру на входе. Код привязан к аккаунту и синхронизируется
// через облако вместе с тренировками, поэтому доступен на всех устройствах.
// Распознавание и отрисовка кода — собственные: без внешних библиотек,
// работают офлайн и не зависят от доступности CDN
const GYM_PASS_KEY = 'skfit_gym_pass';
let gymPassStream = null;
let gymPassScanStop = false;
let gymTorchOn = false;
let profAvgBand = new Array(6).fill(null); // усреднение профиля по кадрам: шум оседает, полосы остаются

function gymPassKey() { return currentUser ? `skfit_gym_pass_${currentUser.id}` : GYM_PASS_KEY; }
function getGymPass() {
  try {
    let v = localStorage.getItem(gymPassKey()) || '';
    if (!v && currentUser && localStorage.getItem(GYM_PASS_KEY)) {
      v = localStorage.getItem(GYM_PASS_KEY);
      localStorage.setItem(gymPassKey(), v);
      localStorage.removeItem(GYM_PASS_KEY);
    }
    return v;
  } catch (e) { return ''; }
}
function saveGymPass(v) {
  try {
    localStorage.setItem(gymPassKey(), v);
    if (currentUser) localStorage.removeItem(GYM_PASS_KEY);
  } catch (e) {}
}

function openGymPass() {
  const code = getGymPass();
  if (code) showGymPass(code);
  else startGymPassScan();
}

function closeGymPassViews() {
  stopGymPassScan();
  const p = document.getElementById('gym-pass-overlay');
  if (p) p.remove();
}

function gymScanStatus(text) {
  const el = document.getElementById('gym-scan-status');
  if (el) el.textContent = text;
}

function finishGymScan(value) {
  if (gymPassScanStop) return;
  gymPassScanStop = true;
  if (value) { saveGymPass(value); persist(); showGymPass(value); }
  else stopGymPassScan();
}

// Отрисовка штрихкода EAN-13 без внешних библиотек: модульная строка
// строится из тех же таблиц, что использует распознаватель, поэтому
// код на экране совпадает с форматом сканера в зале. Работает офлайн
function renderEAN13(canvasEl, code) {
  if (!/^\d{13}$/.test(code)) return false;
  const PARITY = EAN_PARITY[+code[0]];
  if (PARITY === undefined) return false;
  let bits = '101'; // левый защитный
  for (let d = 0; d < 6; d++) {
    bits += PARITY[d] === 'L' ? EAN_L[+code[1 + d]] : EAN_G[+code[1 + d]];
  }
  bits += '01010'; // центральный защитный
  for (let d = 0; d < 6; d++) bits += EAN_R[+code[7 + d]];
  bits += '101';   // правый защитный
  if (bits.length !== 95) return false;

  const QUIET = 11; // свободные поля слева и справа, в модулях
  const modules = 95 + QUIET * 2;
  const box = canvasEl.parentElement || document.body;
  const avail = Math.max(220, (box.clientWidth || 320) - 4);
  const m = Math.max(2, Math.floor(avail / modules));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const W = modules * m;
  const barH = 110, guardExt = 8, padTop = 6, digitsH = 26;
  const H = padTop + barH + guardExt + digitsH;
  canvasEl.width = Math.round(W * dpr);
  canvasEl.height = Math.round(H * dpr);
  canvasEl.style.width = W + 'px';
  canvasEl.style.height = H + 'px';
  const ctx = canvasEl.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000';
  // Полосы: защитные длиннее обычных — так требует стандарт EAN-13
  for (let i = 0; i < 95; i++) {
    if (bits[i] !== '1') continue;
    const x = (QUIET + i) * m;
    const inGuard = i < 3 || (i >= 45 && i < 50) || i >= 92;
    ctx.fillRect(x, padTop, m, barH + (inGuard ? guardExt : 0));
  }
  // Человекочитаемый номер: первая цифра в левом поле, группы по 6 под полосами
  ctx.font = '16px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const digitY = padTop + barH + guardExt + 2;
  ctx.fillText(code[0], (QUIET * m) / 2, digitY);
  ctx.fillText(code.slice(1, 7), (QUIET + 3 + 21) * m, digitY);
  ctx.fillText(code.slice(7), (QUIET + 50 + 21) * m, digitY);
  return true;
}

function showGymPass(code) {
  stopGymPassScan();
  let ov = document.getElementById('gym-pass-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'gym-pass-overlay';
    document.body.appendChild(ov);
  }
  ov.innerHTML = `
    <div class="gym-pass-card">
      <div class="gym-pass-title">Пропуск в спортзал</div>
      <div class="gym-pass-barcode-box"><canvas id="gym-pass-barcode"></canvas></div>
      <p class="gym-pass-hint">Покажи штрихкод сканеру на входе — прибавь яркость экрана</p>
      <div class="gym-pass-actions" style="display:flex; flex-direction:row; gap:10px; margin-top:14px;">
        <button class="gym-pass-btn gym-pass-btn-dark" onclick="resetGymPass()" style="flex:1 1 0; margin:0; padding:14px 10px; height:50px; box-sizing:border-box; border:none; line-height:1.2;">Сбросить</button>
        <button class="gym-pass-btn" onclick="closeGymPassViews()" style="flex:1 1 0; margin:0; padding:14px 10px; height:50px; box-sizing:border-box; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Закрыть</button>
      </div>


    </div>`;
  // Номер рисуется собственным генератором EAN-13 — офлайн, без CDN.
  // Не-13-значный код полосами показать нельзя честно: показываем текстом
  const canvas = document.getElementById('gym-pass-barcode');
  if (!canvas || !renderEAN13(canvas, code)) {
    const box = ov.querySelector('.gym-pass-barcode-box');
    if (box) box.innerHTML = '<div class="gym-pass-code-fallback">' + escapeHtml(code) + '</div>';
  }
}

function resetGymPass() {
  showConfirm('Сбросить сохранённый штрихкод?', { danger: true }).then(ok => {
    if (!ok) return;
    saveGymPass('');
    persist();
    closeGymPassViews();
    startGymPassScan();
  });
}

// Центральная зона прицела: 90% ширины и 45% высоты кадра. Без зума.
function drawVideoZone(video, ctx) {
  const W = video.videoWidth, H = video.videoHeight;
  const w = Math.round(W * 0.9), h = Math.round(H * 0.45);
  ctx.canvas.width = w; ctx.canvas.height = h;
  ctx.drawImage(video, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h, 0, 0, w, h);
  return ctx.canvas;
}

function rotateCanvas90(srcCanvas, dstCtx) {
  const w = srcCanvas.width, h = srcCanvas.height;
  dstCtx.canvas.width = h; dstCtx.canvas.height = w;
  dstCtx.save();
  dstCtx.translate(h / 2, w / 2);
  dstCtx.rotate(Math.PI / 2);
  dstCtx.drawImage(srcCanvas, -w / 2, -h / 2);
  dstCtx.restore();
  return dstCtx.canvas;
}

function rotateCanvasAngle(srcCanvas, deg) {
  const rad = deg * Math.PI / 180;
  const w = srcCanvas.width, h = srcCanvas.height;
  const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
  const c = document.createElement('canvas');
  c.width = Math.round(w * cos + h * sin);
  c.height = Math.round(w * sin + h * cos);
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.translate(c.width / 2, c.height / 2);
  cx.rotate(rad);
  cx.drawImage(srcCanvas, -w / 2, -h / 2);
  return c;
}

// ============ СОБСТВЕННЫЙ РАСПОЗНАВАТЕЛЬ EAN-13 ============
// Читает полосы напрямую из пикселей: строит прогоны чёрное/белое,
// подбирает ширину модуля и расшифровывает битовую строку по таблицам
// EAN-13. Номер принимается только при сходстве служебных
// последовательностей И контрольной суммы
const EAN_L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const EAN_G = ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
const EAN_R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
const EAN_PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];

function parseEAN13(s) {
  if (s.length !== 95) return null;
  if (s.slice(0, 3) !== '101' || s.slice(45, 50) !== '01010' || s.slice(92, 95) !== '101') return null;
  const par = [];
  const left = [];
  for (let d = 0; d < 6; d++) {
    const seg = s.slice(3 + 7 * d, 10 + 7 * d);
    const li = EAN_L.indexOf(seg), gi = EAN_G.indexOf(seg);
    if (li >= 0) { left.push(li); par.push('L'); }
    else if (gi >= 0) { left.push(gi); par.push('G'); }
    else return null;
  }
  const right = [];
  for (let d = 0; d < 6; d++) {
    const seg = s.slice(50 + 7 * d, 57 + 7 * d);
    const ri = EAN_R.indexOf(seg);
    if (ri < 0) return null;
    right.push(ri);
  }
  const first = EAN_PARITY.indexOf(par.join(''));
  if (first < 0) return null;
  const digits = [first].concat(left, right).join('');
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += (+digits[i]) * (i % 2 ? 3 : 1);
  if ((10 - sum % 10) % 10 !== +digits[12]) return null;
  return digits;
}

function cleanedRunsFromBinary(bin) {
  const raw = [];
  let cur = bin[0], len = 1;
  for (let x = 1; x < bin.length; x++) {
    if (bin[x] === cur) len++;
    else { raw.push({ v: cur, l: len }); cur = bin[x]; len = 1; }
  }
  raw.push({ v: cur, l: len });
  const out = [];
  for (const r of raw) {
    if (out.length && r.l < 2) { out[out.length - 1].l += r.l; continue; }
    if (out.length && out[out.length - 1].v === r.v) { out[out.length - 1].l += r.l; continue; }
    out.push({ v: r.v, l: r.l });
  }
  return out;
}

function decodeEAN13FromRuns(seq) {
  if (seq.length < 30) return null;
  const mods = [];
  let cumLen = 0, cumMod = 0;
  let w = seq[0];
  for (let i = 0; i < seq.length; i++) {
    if (w <= 0.2) return null;
    const n = Math.round(seq[i] / w);
    if (n < 1) return null;
    const v = i % 2 === 0 ? '1' : '0';
    for (let k = 0; k < n; k++) mods.push(v);
    cumLen += seq[i]; cumMod += n;
    w = cumLen / cumMod;
    if (cumMod === 95) return parseEAN13(mods.join(''));
    if (cumMod > 95) return null;
  }
  return null;
}

function decodeEAN13Row(bin) {
  const runs = cleanedRunsFromBinary(bin);
  for (let i = 0; i < runs.length; i++) {
    if (runs[i].v !== 1) continue;
    const seq = [];
    for (let j = i; j < runs.length && seq.length < 80; j++) seq.push(runs[j].l);
    const val = decodeEAN13FromRuns(seq);
    if (val) return val;
  }
  return null;
}

// Главный приём живого скана: строки полосы кадра усредняются в один
// одномерный сигнал, а по кадрам сигнал ещё и сглаживается (55/45).
// Шум камеры оседает, полосы остаются. Мгновенный и сглаженный сигналы
// проверяются с тремя порогами каждый
function decodeEAN13Profile(canvas, temporal) {
  const w = canvas.width, h = canvas.height;
  if (!w || !h || w < 100) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const BANDS = 6;
  const bandH = Math.floor(h / BANDS);
  for (let b = 0; b < BANDS; b++) {
    const y0 = b * bandH, y1 = Math.min(h, y0 + bandH);
    if (y1 - y0 < 4) continue;
    const prof = new Float32Array(w);
    for (let y = y0; y < y1; y++) {
      const off = y * w;
      for (let x = 0; x < w; x++)
        prof[x] += data[(off + x) * 4] * 77 + data[(off + x) * 4 + 1] * 151 + data[(off + x) * 4 + 2] * 28;
    }
    for (let x = 0; x < w; x++) prof[x] /= (y1 - y0) * 255;
    let blended = null;
    if (temporal && profAvgBand[b] && profAvgBand[b].length === w) {
      blended = new Float32Array(w);
      for (let x = 0; x < w; x++) blended[x] = prof[x] * 0.55 + profAvgBand[b][x] * 0.45;
    }
    profAvgBand[b] = blended || prof;
    const variants = blended ? [blended, prof] : [prof];
    for (const p of variants) {
      const hist = new Uint32Array(1024);
      for (let x = 0; x < w; x++) hist[Math.min(1023, Math.round(p[x]))]++;
      let p10 = 0, p90 = 1023, acc = 0;
      for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.1) { p10 = v; break; } }
      acc = 0;
      for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.9) { p90 = v; break; } }
      if (p90 - p10 < 55) continue;
      for (const frac of [0.35, 0.5, 0.65]) {
        const t = p10 + (p90 - p10) * frac;
        const bin = new Uint8Array(w);
        for (let x = 0; x < w; x++) bin[x] = p[x] < t ? 1 : 0;
        const val = decodeEAN13Row(bin);
        if (val) return val;
      }
    }
  }
  return null;
}

// Построчный резервный проход: каждая строка — свой порог по перцентилям
function decodeEAN13(canvas) {
  const w = canvas.width, h = canvas.height;
  if (!w || !h || w < 100) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = (data[i * 4] * 77 + data[i * 4 + 1] * 151 + data[i * 4 + 2] * 28) >> 8;
  const step = Math.max(1, Math.floor(h / 220));
  const bin = new Uint8Array(w);
  for (let y = 0; y < h; y += step) {
    const off = y * w;
    const hist = new Uint32Array(256);
    for (let x = 0; x < w; x++) hist[gray[off + x]]++;
    let p10 = 0, p90 = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= w * 0.1) { p10 = v; break; } }
    acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= w * 0.9) { p90 = v; break; } }
    if (p90 - p10 < 55) continue;
    const t = (p10 + p90) / 2;
    for (let x = 0; x < w; x++) bin[x] = gray[off + x] < t ? 1 : 0;
    const val = decodeEAN13Row(bin);
    if (val) return val;
  }
  return null;
}

function toggleGymTorch() {
  const track = gymPassStream && gymPassStream.getVideoTracks()[0];
  if (!track) return;
  gymTorchOn = !gymTorchOn;
  try { track.applyConstraints({ advanced: [{ torch: gymTorchOn }] }); } catch (e) {}
}

// Пинок автофокуса: короткий импульс одиночной фокусировки возвращает
// камеру к поиску резкости, если непрерывный режим «заснул»
function nudgeFocus(track) {
  if (!track || !track.getCapabilities) return;
  let caps = null;
  try { caps = track.getCapabilities(); } catch (e) { return; }
  if (!caps || !caps.focusMode || !caps.focusMode.includes('single')) return;
  try { track.applyConstraints({ advanced: [{ focusMode: 'single' }] }).catch(() => {}); } catch (e) {}
  setTimeout(() => {
    try { track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); } catch (e) {}
  }, 400);
}

// --- Окно сканирования камерой ---
async function startGymPassScan() {
  closeGymPassViews();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Камера недоступна в этом браузере. Введи номер вручную из окна пропуска.');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } }
    });
  } catch (e) {
    alert('Нет доступа к камере. Разреши камеру для этого сайта в настройках браузера.');
    return;
  }
  gymPassStream = stream;
  gymPassScanStop = false;
  gymTorchOn = false;
  profAvgBand.fill(null);

  const ov = document.createElement('div');
  ov.id = 'gym-pass-scan-overlay';
  ov.innerHTML = `
    <div class="gym-scan-top">Наведи код в рамку и держи ровно</div>
    <div class="gym-scan-frame"><div class="gym-scan-laser"></div></div>
    <div class="gym-scan-status" id="gym-scan-status">Включаем камеру…</div>
    <div class="gym-scan-actions" style="display:flex; flex-direction:column; gap:8px; margin-top:14px; width:100%;">
      <div style="display:flex; gap:8px;">
        <button class="gym-pass-btn" onclick="manualGymPassInput()" style="flex:1 1 0; margin:0; padding:14px 4px; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Ввести вручную</button>
        <button class="gym-pass-btn" onclick="document.getElementById('gym-scan-photo').click()" style="flex:1 1 0; margin:0; padding:14px 4px; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Фото кода</button>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="gym-pass-btn gym-pass-btn-dark" onclick="closeGymPassViews()" style="flex:1 1 0; margin:0; padding:14px 4px; border:none; line-height:1.2;">Отмена</button>
        <button class="gym-pass-btn gym-pass-btn-dark" id="gym-torch-btn" onclick="toggleGymTorch()" style="flex:1 1 0; margin:0; padding:14px 4px; border:none; line-height:1.2; visibility:hidden">Фонарик</button>
      </div>
    </div>


    <input id="gym-scan-photo" type="file" accept="image/*" capture="environment" style="display:none" onchange="gymPassPhoto(this)">`;
  document.body.appendChild(ov);

  const video = document.createElement('video');
  video.className = 'gym-scan-video';
  video.setAttribute('playsinline', '');
  video.muted = true;
  ov.prepend(video);
  try { video.srcObject = stream; await video.play(); } catch (e) {}

  const track = stream.getVideoTracks()[0];
  try {
    const caps = track && track.getCapabilities ? track.getCapabilities() : null;
    if (caps && caps.torch) { const tb = document.getElementById('gym-torch-btn'); if (tb) tb.style.visibility = ''; }
    if (caps && caps.focusMode && caps.focusMode.includes('continuous')) {
      track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    }
  } catch (e) {}

  // Нативный распознаватель браузера, если он есть (Android Chrome):
  // добавляет скорость на повёрнутых кодах. На iPhone его нет — там
  // всё делает собственный декодер
  let detector = null;
  if ('BarcodeDetector' in window) {
    try {
      detector = new BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_39','code_128','itf','codabar','qr_code'] });
    } catch (e) { detector = null; }
  }
  const detectOn = async (source) => {
    if (!detector) return null;
    try {
      const found = await detector.detect(source);
      if (found && found.length) return found[0].rawValue;
    } catch (e) {}
    return null;
  };

  const zoneCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rotEanCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  const SCAN_HINT = 'Держи карточку на ~10 см, ровно и неподвижно: автофокусу нужен 1–2 секунды';

  // Свежие кадры: расписание через requestVideoFrameCallback синхронно
  // с конвейером камеры — декодер не тратит попытки на устаревший кадр
  const scheduleTick = (video.requestVideoFrameCallback
    ? () => { try { video.requestVideoFrameCallback(() => tick()); } catch (e) { setTimeout(tick, 100); } }
    : () => setTimeout(tick, 100));

  let frameNo = 0;
  let hintShown = false;
  let resShown = false;
  const tick = async () => {
    if (gymPassScanStop) return;
    if (video.readyState < 2) { scheduleTick(); return; }
    if (!resShown && video.videoWidth) {
      resShown = true;
      gymScanStatus('Ищем штрихкод…');
    }
    if (frameNo > 0 && frameNo % 20 === 0) nudgeFocus(track);
    const zone = drawVideoZone(video, zoneCtx);
    // Свой декодер — каждый кадр
    let value = decodeEAN13Profile(zone, true);
    if (!value && frameNo % 3 === 1) value = decodeEAN13(zone);
    if (!value && frameNo % 4 === 2) value = decodeEAN13(rotateCanvas90(zone, rotEanCtx));
    if (detector) {
      if (!value) value = await detectOn(zone);
      if (!value && frameNo % 6 === 5) value = await detectOn(video);
    }
    frameNo++;
    if (value) return finishGymScan(value);
    if (!hintShown && frameNo > 60) { hintShown = true; gymScanStatus(SCAN_HINT); }
    scheduleTick();
  };
  tick();
}

function stopGymPassScan() {
  gymPassScanStop = true;
  if (gymPassStream) {
    gymPassStream.getTracks().forEach(t => t.stop());
    gymPassStream = null;
  }
  profAvgBand.fill(null);
  const ov = document.getElementById('gym-pass-scan-overlay');
  if (ov) ov.remove();
}

function manualGymPassInput() {
  const v = prompt('Номер со штрихкода карточки:');
  if (!v || !v.trim()) return;
  saveGymPass(v.trim());
  persist();
  showGymPass(v.trim());
}

// Запасной путь: фото из системной камеры — честный автофокус и экспозиция
async function gymPassPhoto(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  gymScanStatus('Разбираем фото…');
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    try {
      const maxSide = 1600;
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const cx = c.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      if (gymPassScanStop) return;

      if ('BarcodeDetector' in window) {
        try {
          const det = new BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_39','code_128','itf','codabar','qr_code'] });
          const found = await det.detect(c);
          if (found && found.length) return finishGymScan(found[0].rawValue);
        } catch (e) {}
      }

      let own = decodeEAN13Profile(c, false);
      if (!own) own = decodeEAN13(c);
      if (own) return finishGymScan(own);
      for (const ang of [-20, -10, 10, 20]) {
        if (gymPassScanStop) return;
        own = decodeEAN13(rotateCanvasAngle(c, ang));
        if (own) return finishGymScan(own);
      }
      // Фото берётся собственным декодером и нативным детектором.
      // Сообщаем об ошибке мягко: чаще всего код просто не попал в кадр
      gymScanStatus('На фото не видно кода — сними ближе, без бликов, или введи вручную');
    } catch (e) {
      gymScanStatus('Не удалось разобрать фото — попробуй ещё раз');
    }
  };
  img.onerror = () => { URL.revokeObjectURL(url); gymScanStatus('Не удалось открыть фото'); };
  img.src = url;
}

