// Jalankan: node tests.js
const { generateSet } = require('./questions.js');
let bad = 0;
for (let seed = 1; seed <= 500; seed++) {
  for (const q of generateSet(seed)) {
        if (q.type === 'peluang') { // cacah semua pasangan bola
      const [m, b] = q.text.match(/\d+/g).map(Number);
      let cocok = 0, semua = 0;
      for (let i = 0; i < m + b; i++)
        for (let j = i + 1; j < m + b; j++) { semua++; if (j < m) cocok++; }
      const [a, c] = q.options[q.answer].split('/').map(Number);
      if (a * semua !== c * cocok) { bad++; console.log('Peluang salah pada seed', seed); }
    }
    if (q.type === 'rata') {
      const [n, lama, , baru] = q.text.match(/\d+/g).map(Number);
      if (n * lama + Number(q.options[q.answer]) !== (n + 1) * baru) { bad++; console.log('Rata-rata salah pada seed', seed); }
    }
    const unik = new Set(q.options).size === q.options.length;
    const valid = Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length;
    if (!unik || !valid || !q.explain) { bad++; console.log('GAGAL pada seed', seed, '\n' + q.text); }
  }
}
if (JSON.stringify(generateSet(7)) !== JSON.stringify(generateSet(7))) { bad++; console.log('Seed tidak deterministik'); }
console.log(bad ? `${bad} masalah ditemukan` : 'Semua tes lulus');
process.exit(bad ? 1 : 0);
