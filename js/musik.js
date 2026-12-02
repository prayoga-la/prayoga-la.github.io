// ===== Musik ambient buatan kode (Web Audio). Tidak memakai file musik apa pun. =====
// Tombol "Nyalakan musik" dibuat otomatis di setiap halaman. Pilihan nyala/mati diingat di browser.
(function () {
  const KUNCI = "prayoga-musik";
  const DURASI_AKOR = 8; // detik per akor

  // Tiap akor: nada pad (angka MIDI) dan nada yang cocok untuk melodi petik di atasnya.
  const AKOR = [
    { pad: [50, 57, 65], mel: [62, 65, 69, 72, 74] }, // Dm
    { pad: [46, 53, 62], mel: [62, 65, 67, 70, 74] }, // Bb
    { pad: [53, 57, 60], mel: [65, 69, 72, 74, 77] }, // F
    { pad: [48, 55, 64], mel: [64, 67, 72, 74, 76] }, // C
  ];

  let ctx = null, bus = null, master = null, timer = null, nyala = false;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.id = "tombol-musik";
  tombol.className = "tombol-musik";
  function perbaruiTombol() {
    tombol.textContent = nyala ? "Matikan musik" : "Nyalakan musik";
    tombol.setAttribute("aria-pressed", String(nyala));
  }
  function simpan(v) { try { localStorage.setItem(KUNCI, v ? "1" : "0"); } catch (e) {} }
  function pernahNyala() { try { return localStorage.getItem(KUNCI) === "1"; } catch (e) { return false; } }

  function pluck(m, t) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    g.connect(bus);
    [["sine", 1, 1], ["triangle", 2, 0.3]].forEach(([tipe, kali, vol]) => {
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.type = tipe; o.frequency.value = mtof(m) * kali; v.gain.value = vol;
      o.connect(v); v.connect(g); o.start(t); o.stop(t + 2.3);
    });
  }

  function bar(t, i) {
    if (!ctx) return;
    const akor = AKOR[i % AKOR.length];
    akor.pad.forEach((m) => [-4, 4].forEach((det) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = mtof(m); o.detune.value = det;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05, t + 2.5);
      g.gain.setValueAtTime(0.05, t + DURASI_AKOR - 0.5);
      g.gain.linearRampToValueAtTime(0, t + DURASI_AKOR + 2.5);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + DURASI_AKOR + 2.6);
    }));
    for (let n = t + 1; n < t + DURASI_AKOR - 1; n += 1.2 + Math.random() * 1.8) {
      if (Math.random() < 0.75) pluck(akor.mel[Math.floor(Math.random() * akor.mel.length)], n);
    }
    const berikut = t + DURASI_AKOR;
    timer = setTimeout(() => bar(berikut, i + 1), Math.max(0, (berikut - 2 - ctx.currentTime) * 1000));
  }

  async function mulai() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    const c = new AC();
    await Promise.race([c.resume().catch(() => {}), new Promise((r) => setTimeout(r, 300))]);
    if (c.state !== "running") { c.close(); return false; } // diblokir browser
    ctx = c;
    master = ctx.createGain(); master.gain.value = 0;
    bus = ctx.createGain();
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 1800;
    const delay = ctx.createDelay(1); delay.delayTime.value = 0.45;
    const fb = ctx.createGain(); fb.gain.value = 0.35;
    const wet = ctx.createGain(); wet.gain.value = 0.3;
    bus.connect(filter); filter.connect(master);
    filter.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
    master.connect(ctx.destination);
    master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 2.5); // masuk perlahan
    bar(ctx.currentTime + 0.1, 0);
    return true;
  }

  function berhenti() {
    clearTimeout(timer);
    if (!ctx) return;
    const c = ctx, now = c.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.8); // turun perlahan
    setTimeout(() => c.close(), 900);
    ctx = null;
  }

  async function hidupkan() { nyala = await mulai(); perbaruiTombol(); return nyala; }

  tombol.addEventListener("click", async () => {
    if (nyala) { berhenti(); nyala = false; simpan(false); }
    else { if (await hidupkan()) simpan(true); }
    perbaruiTombol();
  });

  // Kalau tadi musik menyala di halaman lain, coba lanjutkan. Kalau diblokir browser,
  // musik akan menyala begitu pengunjung mengetuk di mana saja.
  function lanjutkanSetelahSentuhan(e) {
    if (e.target === tombol || nyala || !pernahNyala()) return;
    hidupkan().then((ok) => { if (ok) document.removeEventListener("pointerdown", lanjutkanSetelahSentuhan); });
  }
  perbaruiTombol();
  document.body.appendChild(tombol);
  if (pernahNyala()) {
    hidupkan().then((ok) => { if (!ok) document.addEventListener("pointerdown", lanjutkanSetelahSentuhan); });
  }
})();