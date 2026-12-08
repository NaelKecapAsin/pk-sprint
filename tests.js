// Jalankan: node tests.js
const { generateSet } = require('./questions.js');
let bad = 0;
for (let seed = 1; seed <= 500; seed++) {
  for (const q of generateSet(seed)) {
    const unik = new Set(q.options).size === q.options.length;
    const valid = Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length;
    if (!unik || !valid || !q.explain) { bad++; console.log('GAGAL pada seed', seed, '\n' + q.text); }
  }
}
if (JSON.stringify(generateSet(7)) !== JSON.stringify(generateSet(7))) { bad++; console.log('Seed tidak deterministik'); }
console.log(bad ? `${bad} masalah ditemukan` : 'Semua tes lulus');
process.exit(bad ? 1 : 0);
