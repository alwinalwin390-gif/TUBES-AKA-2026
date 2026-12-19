
const elAlgoritma = document.getElementById("algoritma");
const elUkuran = document.getElementById("ukuran");
const elSkenario = document.getElementById("skenario");
const elBerkas = document.getElementById("berkas");
const elInfoData = document.getElementById("infoData");
const elBarisKolom = document.getElementById("barisKolom");
const elKolom = document.getElementById("kolomNilai");
const elTombol = document.getElementById("tombolJalan");
const elStatus = document.getElementById("status");
const elTabel = document.querySelector("#tabel tbody");
const elCatatan = document.getElementById("catatan");
const elCek = document.getElementById("cekHasil");
const kanvas = document.getElementById("grafik");

let csvHeader = [];
let csvBaris = [];
let dataCsv = null;

function parseCsv(teks) {
  const hasil = [];
  let baris = [];
  let sel = "";
  let dalamKutip = false;

  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (dalamKutip) {
      if (c === '"' && teks[i + 1] === '"') {
        sel += '"';
        i++;
      } else if (c === '"') {
        dalamKutip = false;
      } else {
        sel += c;
      }
    } else if (c === '"') {
      dalamKutip = true;
    } else if (c === ",") {
      baris.push(sel);
      sel = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && teks[i + 1] === "\n") i++;
      baris.push(sel);
      sel = "";
      if (baris.length > 1 || baris[0] !== "") hasil.push(baris);
      baris = [];
    } else {
      sel += c;
    }
  }
  if (sel !== "" || baris.length > 0) {
    baris.push(sel);
    hasil.push(baris);
  }
  return hasil;
}

function kolomNumerik(idx) {
  let ok = 0;
  let total = 0;
  for (let i = 0; i < csvBaris.length && total < 200; i++) {
    const v = csvBaris[i][idx];
    if (v === undefined || v === "") continue;
    total++;
    if (!isNaN(parseFloat(v))) ok++;
  }
  return total > 0 && ok / total > 0.8;
}

function cariKolomNama() {
  const calon = ["long_name", "short_name", "name", "player", "player_name"];
  for (const c of calon) {
    const idx = csvHeader.findIndex((h) => h.trim().toLowerCase() === c);
    if (idx >= 0) return idx;
  }
  return -1;
}

function siapkanDataCsv() {
  const idxNilai = csvHeader.indexOf(elKolom.value);
  const idxNama = cariKolomNama();
  const hasil = [];
  for (let i = 0; i < csvBaris.length; i++) {
    const v = parseFloat(csvBaris[i][idxNilai]);
    if (isNaN(v)) continue;
    const nama = idxNama >= 0 ? csvBaris[i][idxNama] : "Pemain " + (i + 1);
    hasil.push({ nama: nama, nilai: v });
  }
  dataCsv = hasil;
  elInfoData.textContent =
    "CSV dipakai: " + hasil.length + " baris, kolom '" + elKolom.value + "'.";
}

elBerkas.addEventListener("change", () => {
  const file = elBerkas.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const semua = parseCsv(reader.result);
    csvHeader = semua[0].map((h) => h.trim());
    csvBaris = semua.slice(1);

    elKolom.innerHTML = "";
    csvHeader.forEach((h, idx) => {
      if (kolomNumerik(idx)) {
        const op = document.createElement("option");
        op.value = h;
        op.textContent = h;
        elKolom.appendChild(op);
      }
    });

    if (elKolom.options.length === 0) {
      dataCsv = null;
      elBarisKolom.hidden = true;
      elInfoData.textContent = "Tidak ada kolom angka di file ini.";
      return;
    }
    for (const op of elKolom.options) {
      if (op.value.toLowerCase() === "overall") elKolom.value = op.value;
    }
    elBarisKolom.hidden = false;
    siapkanDataCsv();
  };
  reader.readAsText(file);
});

elKolom.addEventListener("change", siapkanDataCsv);

function bacaUkuran() {
  const daftar = elUkuran.value
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((x) => !isNaN(x) && x > 0);
  daftar.sort((a, b) => a - b);
  return daftar.filter((x, i) => i === 0 || x !== daftar[i - 1]);
}

function tunggu() {
  return new Promise((res) => setTimeout(res, 0));
}

function format(ms) {
  if (ms === null) return '<span class="err">stack overflow</span>';
  if (ms === undefined) return "-";
  if (ms < 0.01) return ms.toFixed(5);
  return ms.toFixed(3);
}

let hasilUji = [];

async function jalankan() {
  const ukuran = bacaUkuran();
  if (ukuran.length === 0) {
    alert("Isi ukuran input dulu, contoh: 10, 100, 1000");
    return;
  }
  const pilih = elAlgoritma.value;
  const skenario = elSkenario.value;

  elTombol.disabled = true;
  elTabel.innerHTML = "";
  hasilUji = [];
  let dataTerakhir = null;

  for (let i = 0; i < ukuran.length; i++) {
    const n = ukuran[i];
    elStatus.textContent = "Mengukur n = " + n + " (" + (i + 1) + "/" + ukuran.length + ")...";
    await tunggu();

    const data = buatData(n, skenario, dataCsv);
    dataTerakhir = data;

    const baris = { n: n, rekursif: undefined, iteratif: undefined };
    if (pilih === "rekursif" || pilih === "keduanya") {
      baris.rekursif = ukurWaktu(quickSortRekursif, data);
    }
    if (pilih === "iteratif" || pilih === "keduanya") {
      baris.iteratif = ukurWaktu(quickSortIteratif, data);
    }
    hasilUji.push(baris);
    tambahBaris(baris);
    gambarGrafik(hasilUji);
    await tunggu();
  }

  elStatus.textContent = "Selesai.";
  elTombol.disabled = false;
  elCatatan.textContent =
    "Waktu = rata-rata satu kali sort (ms), diulang beberapa kali untuk n kecil. " +
    "Kondisi data: " + elSkenario.options[elSkenario.selectedIndex].text + ".";
  tampilkanCek(dataTerakhir);
}

function tambahBaris(b) {
  let rasio = "-";
  if (typeof b.rekursif === "number" && typeof b.iteratif === "number" && b.iteratif > 0) {
    rasio = (b.rekursif / b.iteratif).toFixed(2) + "x";
  }
  const tr = document.createElement("tr");
  tr.innerHTML =
    "<td>" + b.n + "</td><td>" + format(b.rekursif) + "</td><td>" +
    format(b.iteratif) + "</td><td>" + rasio + "</td>";
  elTabel.appendChild(tr);
}

function tampilkanCek(data) {
  if (!data) return;
  const salinan = data.slice();
  quickSortIteratif(salinan);
  const atas = salinan.slice(-5).reverse();
  const teks = atas.map((p) => p.nama + " (" + Math.floor(p.nilai) + ")").join(", ");
  elCek.textContent =
    "Dari n = " + salinan.length + ": nilai terkecil " + Math.floor(salinan[0].nilai) +
    ", nilai terbesar " + Math.floor(salinan[salinan.length - 1].nilai) +
    ". Lima teratas: " + teks + ".";
}

function gambarGrafik(data) {
  const skala = window.devicePixelRatio || 1;
  const W = 860;
  const H = 420;
  kanvas.width = W * skala;
  kanvas.height = H * skala;
  const g = kanvas.getContext("2d");
  g.scale(skala, skala);
  g.clearRect(0, 0, W, H);

  const kiri = 70, kanan = 25, atas = 25, bawah = 55;
  const lebar = W - kiri - kanan;
  const tinggi = H - atas - bawah;

  const semuaN = data.map((d) => d.n);
  const minN = Math.min(...semuaN);
  const maxN = Math.max(...semuaN);
  let maxY = 0;
  data.forEach((d) => {
    if (typeof d.rekursif === "number") maxY = Math.max(maxY, d.rekursif);
    if (typeof d.iteratif === "number") maxY = Math.max(maxY, d.iteratif);
  });
  if (maxY === 0) maxY = 1;
  maxY *= 1.1;

  const px = (n) => (maxN === minN ? kiri + lebar / 2 : kiri + ((n - minN) / (maxN - minN)) * lebar);
  const py = (v) => atas + tinggi - (v / maxY) * tinggi;

  g.font = "12px Arial";
  g.fillStyle = "#444";
  g.strokeStyle = "#e1e4e8";
  g.lineWidth = 1;
  g.textAlign = "right";
  for (let k = 0; k <= 5; k++) {
    const v = (maxY / 5) * k;
    const y = py(v);
    g.beginPath();
    g.moveTo(kiri, y);
    g.lineTo(W - kanan, y);
    g.stroke();
    g.fillText(v < 1 ? v.toFixed(3) : v.toFixed(1), kiri - 8, y + 4);
  }

  g.textAlign = "center";
  for (let k = 0; k <= 5; k++) {
    const n = Math.round(minN + ((maxN - minN) / 5) * k);
    g.fillText(n, px(n), H - bawah + 18);
  }

  g.strokeStyle = "#333";
  g.beginPath();
  g.moveTo(kiri, atas);
  g.lineTo(kiri, atas + tinggi);
  g.lineTo(W - kanan, atas + tinggi);
  g.stroke();

  g.fillStyle = "#333";
  g.fillText("Ukuran input (n)", kiri + lebar / 2, H - 12);
  g.save();
  g.translate(16, atas + tinggi / 2);
  g.rotate(-Math.PI / 2);
  g.fillText("Waktu (ms)", 0, 0);
  g.restore();

  function garis(kunci, warna) {
    const titik = data.filter((d) => typeof d[kunci] === "number");
    if (titik.length === 0) return;
    g.strokeStyle = warna;
    g.fillStyle = warna;
    g.lineWidth = 2;
    g.beginPath();
    titik.forEach((d, i) => {
      if (i === 0) g.moveTo(px(d.n), py(d[kunci]));
      else g.lineTo(px(d.n), py(d[kunci]));
    });
    g.stroke();
    titik.forEach((d) => {
      g.beginPath();
      g.arc(px(d.n), py(d[kunci]), 3.5, 0, Math.PI * 2);
      g.fill();
    });
  }
  garis("rekursif", "#d1495b");
  garis("iteratif", "#2e6f9e");

  g.textAlign = "left";
  g.fillStyle = "#d1495b";
  g.fillRect(kiri + 15, atas + 8, 14, 4);
  g.fillStyle = "#333";
  g.fillText("Rekursif", kiri + 35, atas + 14);
  g.fillStyle = "#2e6f9e";
  g.fillRect(kiri + 110, atas + 8, 14, 4);
  g.fillStyle = "#333";
  g.fillText("Iteratif", kiri + 130, atas + 14);
}

elTombol.addEventListener("click", jalankan);
gambarGrafik([{ n: 0, rekursif: undefined, iteratif: undefined }]);
