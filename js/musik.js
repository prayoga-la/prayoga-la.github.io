// ===== Musik ambient buatan kode (Web Audio). Tidak memakai file musik apa pun. =====
// Tombol musik dibuat otomatis di setiap halaman. Pilihan nyala/mati diingat di browser.
// Halaman biasa memakai tema "istirahat" (pelan). Halaman Alam memakai tema "petualangan" (lebih semangat).
(function () {
  const KUNCI = "prayoga-musik";
  const VOLUME = 1.0; // naikkan (mis. 1.4) kalau masih kurang keras, turunkan kalau terlalu keras

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const acak = (daftar) => daftar[Math.floor(Math.random() * daftar.length)];

  let ctx = null, bus = null, master = null, timer = null, nyala = false, noiseBuf = null;

  // ---------- Bunyi dasar ----------
  function pluck(m, t, vol, dur) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    g.connect(bus);
    [["sine", 1, 1], ["triangle", 2, 0.3]].forEach(([tipe, kali, v]) => {
      const o = ctx.createOscillator(), x = ctx.createGain();
      o.type = tipe; o.frequency.value = mtof(m) * kali; x.gain.value = v;
      o.connect(x); x.connect(g); o.start(t); o.stop(t + dur + 0.1);
    });
  }
  function pad(notes, t, panjang, vol, naik) {
    notes.forEach((m) => [-4, 4].forEach((det) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = mtof(m); o.detune.value = det;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + naik);
      g.gain.setValueAtTime(vol, t + panjang - 0.3);
      g.gain.linearRampToValueAtTime(0, t + panjang + naik);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + panjang + naik + 0.1);
    }));
  }
  function bass(m, t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = mtof(m);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.4, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.6);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.2);
  }
  function hat(t) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = 7000;
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + 0.06);
  }

  // ---------- Tema 1: istirahat (halaman biasa) ----------
  const AKOR_ISTIRAHAT = [
    { pad: [50, 57, 65], mel: [62, 65, 69, 72, 74] }, // Dm
    { pad: [46, 53, 62], mel: [62, 65, 67, 70, 74] }, // Bb
    { pad: [53, 57, 60], mel: [65, 69, 72, 74, 77] }, // F
    { pad: [48, 55, 64], mel: [64, 67, 72, 74, 76] }, // C
  ];
  const ISTIRAHAT = {
    filter: 1800, delay: 0.45,
    bar(t, i) {
      const dur = 8, a = AKOR_ISTIRAHAT[i % AKOR_ISTIRAHAT.length];
      pad(a.pad, t, dur, 0.09, 2.5);
      for (let n = t + 1; n < t + dur - 1; n += 1.2 + Math.random() * 1.8) {
        if (Math.random() < 0.75) pluck(acak(a.mel), n, 0.35, 2.2);
      }
      return dur;
    },
  };

  // ---------- Tema 2: petualangan (halaman Alam), G mayor, 104 ketukan per menit ----------
  const BEAT = 60 / 104;
  const AKOR_PETUALANGAN = [
    { bass: 43, pad: [55, 59, 62], arp: [67, 71, 74, 79] }, // G
    { bass: 50, pad: [57, 62, 66], arp: [66, 69, 74, 78] }, // D
    { bass: 52, pad: [55, 59, 64], arp: [64, 67, 71, 76] }, // Em
    { bass: 48, pad: [55, 60, 64], arp: [64, 67, 72, 76] }, // C
  ];
  const SKALA_PETUALANGAN = [67, 69, 71, 74, 76, 79, 81];
  const POLA_ARPEGGIO = [0, 1, 2, 3, 2, 1, 2, 1];
  const PETUALANGAN = {
    filter: 2600, delay: BEAT * 0.75,
    bar(t, i) {
      const dur = 4 * BEAT, a = AKOR_PETUALANGAN[i % AKOR_PETUALANGAN.length];
      pad(a.pad, t, dur, 0.04, 0.3);
      bass(a.bass, t); bass(a.bass, t + 2 * BEAT);
      kick(t); kick(t + 2 * BEAT);
      for (let k = 0; k < 4; k++) hat(t + (k + 0.5) * BEAT);
      for (let k = 0; k < 8; k++) {
        const w = t + k * 0.5 * BEAT;
        if (i % 2 === 0) pluck(a.arp[POLA_ARPEGGIO[k]], w, 0.32, 0.9);
        else if (Math.random() < 0.65) pluck(acak(SKALA_PETUALANGAN), w, 0.32, 0.9);
      }
      return dur;
    },
  };

  const tema = document.querySelector(".ruang-alam") ? PETUALANGAN : ISTIRAHAT;

  // ---------- Pemutar ----------
  function jadwal(t, i) {
    if (!ctx) return;
    const dur = tema.bar(t, i), berikut = t + dur;
    timer = setTimeout(() => jadwal(berikut, i + 1), Math.max(0, (berikut - 1.5 - ctx.currentTime) * 1000));
  }

  async function mulai() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    const c = new AC();
    await Promise.race([c.resume().catch(() => {}), new Promise((r) => setTimeout(r, 300))]);
    if (c.state !== "running") { c.close(); return false; } // diblokir browser
    ctx = c;
    noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let n = 0; n < data.length; n++) data[n] = Math.random() * 2 - 1;

    master = ctx.createGain(); master.gain.value = 0;
    bus = ctx.createGain();
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = tema.filter;
    const delay = ctx.createDelay(1); delay.delayTime.value = tema.delay;
    const fb = ctx.createGain(); fb.gain.value = 0.35;
    const wet = ctx.createGain(); wet.gain.value = 0.3;
    const komp = ctx.createDynamicsCompressor(); // menjaga suara tetap keras tapi tidak pecah
    komp.threshold.value = -14; komp.ratio.value = 6; komp.attack.value = 0.01; komp.release.value = 0.25;
    bus.connect(filter); filter.connect(master);
    filter.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
    master.connect(komp); komp.connect(ctx.destination);
    master.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 2.5); // masuk perlahan
    jadwal(ctx.currentTime + 0.1, 0);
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

  // ---------- Tombol ----------
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.id = "tombol-musik";
  tombol.className = "tombol-musik";
  function perbaruiTombol() {
    tombol.textContent = "Musik";
    const label = nyala ? "Matikan musik" : "Nyalakan musik";
    tombol.setAttribute("aria-label", label); tombol.title = label;
    tombol.setAttribute("aria-pressed", String(nyala));
  }
  function simpan(v) { try { localStorage.setItem(KUNCI, v ? "1" : "0"); } catch (e) {} }
  function pernahNyala() { try { return localStorage.getItem(KUNCI) === "1"; } catch (e) { return false; } }
  async function hidupkan() { nyala = await mulai(); perbaruiTombol(); return nyala; }

  tombol.addEventListener("click", async () => {
    if (nyala) { berhenti(); nyala = false; simpan(false); }
    else if (await hidupkan()) simpan(true);
    perbaruiTombol();
  });

  // Kalau tadi musik menyala di halaman lain, coba lanjutkan. Kalau diblokir browser,
  // musik menyala begitu pengunjung mengetuk di mana saja.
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