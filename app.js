// Antarmuka PK Sprint: layar beranda, kuis, dan hasil.
const TOTAL_SECONDS = 10 * 60;
const $ = (id) => document.getElementById(id);

let qs, idx, picks, endAt, timerId;

function show(id) {
  document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== id; });
}

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function start() {
  qs = generateSet(Math.floor(Math.random() * 2 ** 31));
  idx = 0;
  picks = Array(qs.length).fill(null);
  endAt = Date.now() + TOTAL_SECONDS * 1000;
  clearInterval(timerId);
  timerId = setInterval(tick, 250);
  show('quiz');
  render();
  tick();
}

function tick() {
  const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  const t = $('timer');
  t.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  t.classList.toggle('low', left <= 60);
  if (left === 0) finish();
}

function render() {
  const q = qs[idx];
  $('count').textContent = `Soal ${idx + 1} dari ${qs.length}`;
  $('qtext').textContent = q.text;

  const dots = $('dots');
  dots.replaceChildren(...qs.map((_, i) =>
    h('li', i === idx ? 'now' : picks[i] !== null ? 'done' : '')));

  const box = $('opts');
  box.replaceChildren(...q.options.map((label, i) => {
    const b = h('button', 'opt');
    b.type = 'button';
    b.setAttribute('aria-pressed', picks[idx] === i);
    b.append(h('span', 'bubble', String.fromCharCode(65 + i)), h('span', 'label', label));
    b.addEventListener('click', () => { picks[idx] = i; render(); });
    return b;
  }));

  const last = idx === qs.length - 1;
  $('next').textContent = picks[idx] === null ? (last ? 'Selesai tanpa menjawab' : 'Lewati') : (last ? 'Selesai' : 'Lanjut');
}

function next() {
  if (idx === qs.length - 1) finish();
  else { idx++; render(); }
}

function finish() {
  if ($('quiz').hidden) return; // sudah selesai, jangan hitung dua kali
  clearInterval(timerId);
  const used = Math.min(TOTAL_SECONDS, Math.round(TOTAL_SECONDS - (endAt - Date.now()) / 1000));
  const correct = qs.filter((q, i) => picks[i] === q.answer).length;

  let best = correct;
  try {
    best = Math.max(correct, Number(localStorage.getItem('pk-best')) || 0);
    localStorage.setItem('pk-best', best);
  } catch { /* penyimpanan tidak tersedia, abaikan */ }

  $('score').textContent = `${correct} / ${qs.length}`;
  $('summary').textContent = `Waktu terpakai ${Math.floor(used / 60)} menit ${used % 60} detik. Skor terbaik di perangkat ini: ${best}.`;

  $('review').replaceChildren(...qs.map((q, i) => {
    const li = h('li', 'item');
    const status = picks[i] === null ? 'Dilewati' : picks[i] === q.answer ? 'Benar' : 'Salah';
    li.classList.add(status === 'Benar' ? 'ok' : status === 'Salah' ? 'no' : 'skip');
    li.append(h('p', 'status', `${i + 1}. ${status}`), h('p', 'qs', q.text));
    if (status !== 'Benar') {
      if (picks[i] !== null) li.append(h('p', '', `Jawaban Anda: ${q.options[picks[i]]}`));
      const ans = h('p', '', 'Jawaban benar: ');
      ans.append(h('mark', '', q.options[q.answer]));
      li.append(ans);
    }
    li.append(h('p', 'why', q.explain));
    return li;
  }));
  show('result');
  window.scrollTo(0, 0);
}

$('start').addEventListener('click', start);
$('next').addEventListener('click', next);
$('again').addEventListener('click', start);
