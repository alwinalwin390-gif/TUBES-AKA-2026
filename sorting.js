
function tukar(a, i, j) {
  const temp = a[i];
  a[i] = a[j];
  a[j] = temp;
}

function partisi(a, lo, hi) {
  const pivot = a[hi].nilai;
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (a[j].nilai <= pivot) {
      i++;
      tukar(a, i, j);
    }
  }
  tukar(a, i + 1, hi);
  return i + 1;
}

function quickSortRekursif(a, lo, hi) {
  if (lo === undefined) {
    lo = 0;
    hi = a.length - 1;
  }
  if (lo < hi) {
    const p = partisi(a, lo, hi);
    quickSortRekursif(a, lo, p - 1);
    quickSortRekursif(a, p + 1, hi);
  }
}

function quickSortIteratif(a) {
  if (a.length < 2) return;
  const stack = [0, a.length - 1];
  while (stack.length > 0) {
    const hi = stack.pop();
    const lo = stack.pop();
    if (lo < hi) {
      const p = partisi(a, lo, hi);
      stack.push(lo, p - 1);
      stack.push(p + 1, hi);
    }
  }
}

function acakNormal(rata, sd) {
  const u = 1 - Math.random();
  const v = Math.random();
  return rata + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function ambilPemain(n, sumber) {
  const hasil = new Array(n);
  for (let i = 0; i < n; i++) {
    if (sumber && sumber.length > 0) {
      const p = sumber[Math.floor(Math.random() * sumber.length)];
      hasil[i] = { nama: p.nama, nilai: p.nilai };
    } else {
      let r = Math.round(acakNormal(66, 7));
      if (r < 40) r = 40;
      if (r > 99) r = 99;
      hasil[i] = { nama: "Pemain " + (i + 1), nilai: r };
    }
  }
  return hasil;
}

function susunTerbaik(s) {
  const n = s.length;
  if (n <= 1) return s.slice();
  const mid = Math.floor((n - 1) / 2);
  const kiri = susunTerbaik(s.slice(0, mid));
  const kanan = susunTerbaik(s.slice(mid + 1));
  if (kanan.length > 0) kanan.unshift(kanan.pop());
  return kiri.concat(kanan, [s[mid]]);
}

function buatData(n, skenario, sumber) {
  const data = ambilPemain(n, sumber);
  if (skenario === "acak") return data;

  data.sort((x, y) => x.nilai - y.nilai);

  if (skenario === "terbaik") {
    for (let i = 0; i < n; i++) data[i].nilai = data[i].nilai + i / (n + 1);
    return susunTerbaik(data);
  }
  if (skenario === "terbalik") data.reverse();

  if (skenario === "hampir" && n > 1) {
    const jumlahTukar = Math.max(1, Math.floor(n * 0.02));
    for (let k = 0; k < jumlahTukar; k++) {
      const i = Math.floor(Math.random() * n);
      const j = Math.floor(Math.random() * n);
      tukar(data, i, j);
    }
  }
  return data;
}

function sudahUrut(a) {
  for (let i = 1; i < a.length; i++) {
    if (a[i - 1].nilai > a[i].nilai) return false;
  }
  return true;
}

function jumlahUlang(n) {
  const u = Math.floor(50000 / n);
  return Math.max(1, Math.min(500, u));
}

function ukurWaktu(fungsiSort, data) {
  const ulang = jumlahUlang(data.length);
  const salinan = [];
  for (let k = 0; k < ulang; k++) salinan.push(data.slice());

  let t0, t1;
  try {
    t0 = performance.now();
    for (let k = 0; k < ulang; k++) fungsiSort(salinan[k]);
    t1 = performance.now();
  } catch (e) {
    if (e instanceof RangeError) return null;
    throw e;
  }

  if (!sudahUrut(salinan[ulang - 1])) {
    throw new Error("Hasil sort salah!");
  }
  return (t1 - t0) / ulang;
}

if (typeof module !== "undefined") {
  module.exports = {
    quickSortRekursif,
    quickSortIteratif,
    buatData,
    ukurWaktu,
    sudahUrut,
  };
}
