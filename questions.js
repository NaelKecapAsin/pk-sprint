// Pembuat soal PK Sprint. Fungsi murni: seed yang sama selalu menghasilkan soal yang sama.

function makeRng(seed) { // pengacak berbenih (mulberry32)
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      const c = [...arr];
      for (let i = c.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [c[i], c[j]] = [c[j], c[i]];
      }
      return c;
    },
  };
}

const rp = (n) => 'Rp' + n.toLocaleString('id-ID');

// Soal pilihan ganda berangka: 1 jawaban benar + pengecoh yang unik, lalu diacak.
function numericQuestion(r, text, correct, wrong, explain, fmt = String) {
  const set = [correct];
  for (const w of wrong) if (w > 0 && !set.includes(w)) set.push(w);
  const step = Math.max(1, Math.round(correct * 0.05));
  for (let k = 1; set.length < 5; k++) {
    const w = correct + (r.int(0, 1) ? 1 : -1) * k * step;
    if (w > 0 && !set.includes(w)) set.push(w);
  }
  const opts = r.shuffle(set.slice(0, 5));
  return { text, options: opts.map(fmt), answer: opts.indexOf(correct), explain };
}

const COMPARE_OPTIONS = ['P > Q', 'P < Q', 'P = Q', 'Hubungan P dan Q tidak dapat ditentukan'];

function genCompare(r) {
  let p, q, cmp, explain;
  if (r.next() < 0.5) { // persen dari suatu bilangan
    const pcts = [10, 20, 25, 40, 50, 60, 75];
    const a = r.pick(pcts), b = r.pick([40, 80, 120, 160, 200, 240, 300, 400]);
    let c = r.pick(pcts), d = r.pick([40, 80, 120, 160, 200, 240, 300, 400]);
    if (r.next() < 0.3) { // paksa kuantitas sama
      const opts = pcts.filter((x) => x !== a && (a * b) % x === 0);
      if (opts.length) { c = r.pick(opts); d = (a * b) / c; }
    }
    cmp = Math.sign(a * b - c * d);
    p = `P = ${a}% dari ${b}`; q = `Q = ${c}% dari ${d}`;
    explain = `P = ${a}% × ${b} = ${a * b / 100} dan Q = ${c}% × ${d} = ${c * d / 100}.`;
  } else { // pecahan
    const b = r.int(3, 9), a = r.int(1, b - 1);
    let d = r.int(3, 9), c = r.int(1, d - 1);
    if (r.next() < 0.25) { const k = r.int(2, 3); c = a * k; d = b * k; }
    cmp = Math.sign(a * d - c * b);
    p = `P = ${a}/${b}`; q = `Q = ${c}/${d}`;
    explain = `Kali silang: ${a} × ${d} = ${a * d} dan ${c} × ${b} = ${c * b}.`;
  }
  return {
    text: `Bandingkan kuantitas P dan Q.\n${p}\n${q}`,
    options: COMPARE_OPTIONS, answer: cmp > 0 ? 0 : cmp < 0 ? 1 : 2, explain,
  };
}

function genSequence(r) {
  const kind = r.pick(['aritmetika', 'geometri', 'selisih']);
  const t = []; let next, wrong, explain;
  if (kind === 'aritmetika') {
    const s = r.int(2, 20), d = r.int(2, 9);
    for (let i = 0; i < 5; i++) t.push(s + i * d);
    next = s + 5 * d; wrong = [next - d, next + d, next + 1, next - 1];
    explain = `Selisih tetap ${d}, jadi ${t[4]} + ${d} = ${next}.`;
  } else if (kind === 'geometri') {
    const s = r.int(1, 4), m = r.pick([2, 3]);
    for (let i = 0; i < 5; i++) t.push(s * m ** i);
    next = s * m ** 5; wrong = [t[4] + (t[4] - t[3]), next - m, next + m];
    explain = `Setiap suku dikali ${m}, jadi ${t[4]} × ${m} = ${next}.`;
  } else {
    const s = r.int(1, 10), d1 = r.int(1, 4), k = r.int(1, 3);
    t.push(s);
    for (let i = 0; i < 4; i++) t.push(t[i] + d1 + i * k);
    next = t[4] + d1 + 4 * k; wrong = [t[4] + (t[4] - t[3]), next + k, next - k];
    explain = `Selisih antarsuku naik ${k} setiap langkah (${d1}, ${d1 + k}, ...), selisih berikutnya ${d1 + 4 * k}, jadi ${t[4]} + ${d1 + 4 * k} = ${next}.`;
  }
  return numericQuestion(r, `Tentukan suku berikutnya dari barisan:\n${t.join(', ')}, ...`, next, wrong, explain);
}

function genDiscount(r) {
  const price = r.int(10, 100) * 10000;
  const a = r.pick([10, 20, 25, 30]), b = r.pick([5, 10, 15, 20]);
  const after1 = price * (100 - a) / 100;
  const final = (price / 10000) * (100 - a) * (100 - b);
  const wrong = [price * (100 - a - b) / 100, after1, price * (100 - b) / 100];
  return numericQuestion(r,
    `Sebuah barang berharga ${rp(price)} mendapat diskon ${a}%, lalu diskon tambahan ${b}% dari harga setelah diskon pertama. Berapa harga akhirnya?`,
    final, wrong,
    `Setelah diskon pertama: ${rp(after1)}. Diskon kedua dihitung dari harga itu: ${rp(after1)} × ${100 - b}% = ${rp(final)}. Dua diskon tidak bisa langsung dijumlahkan.`,
    rp);
}

function genAverage(r) {
  const n = r.int(4, 9), lama = r.int(50, 70), naik = r.int(1, 3);
  const baru = lama + naik;
  const nilai = baru * (n + 1) - lama * n;
  return numericQuestion(r,
    `Rata-rata nilai ${n} siswa adalah ${lama}. Setelah 1 siswa bergabung, rata-ratanya menjadi ${baru}. Berapa nilai siswa baru itu?`,
    nilai, [baru, baru + naik, nilai - naik, nilai + naik],
    `Jumlah nilai baru dikurangi jumlah lama: ${n + 1} × ${baru} - ${n} × ${lama} = ${nilai}.`);
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const pecahan = (a, b) => `${a / gcd(a, b)}/${b / gcd(a, b)}`;

function genProbability(r) {
  const m = r.int(2, 6), b = r.int(2, 6), n = m + b;
  const total = n * (n - 1);
  const benar = pecahan(m * (m - 1), total);
  const set = new Set([benar, pecahan(m * m, n * n), pecahan(m, n), pecahan(m - 1, n - 1)]);
  while (set.size < 5) set.add(pecahan(r.int(1, total - 1), total));
  const options = r.shuffle([...set]);
  return {
    text: `Sebuah kantong berisi ${m} bola merah dan ${b} bola biru. Dua bola diambil sekaligus. Berapa peluang keduanya merah?`,
    options, answer: options.indexOf(benar),
    explain: `Peluang bola pertama merah ${m}/${n}, lalu bola kedua ${m - 1}/${n - 1}. Hasil kalinya ${benar}.`,
  };
}

const GENERATORS = { banding: genCompare, barisan: genSequence, diskon: genDiscount, rata: genAverage, peluang: genProbability };
function generateSet(seed, n = 10) {
  const r = makeRng(seed);
  const plan = r.shuffle(['banding', 'banding', 'banding', 'barisan', 'barisan', 'diskon', 'diskon', 'rata', 'rata', 'peluang']);  return plan.slice(0, n).map((type) => ({ type, ...GENERATORS[type](r) }));
}

if (typeof module !== 'undefined') module.exports = { makeRng, generateSet };
