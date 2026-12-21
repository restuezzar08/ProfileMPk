(function () {
  const data = window.MPK_DATA;
  if (!data) return;

  const STORAGE_ASPIRASI_KEY = "mpk_smkn1pwt_aspirasi_v1";
  const STORAGE_OPREC_KEY = "mpk_smkn1pwt_oprec_v1";

  let anggotaMode = "aktif";
  let selectedMasaBakti = data.pengurusLama && data.pengurusLama.length ? data.pengurusLama[0].masaBakti : "";
  let activeKomisi = "Semua";
  let anggotaQuery = "";
  let activeProkerStatus = "Semua";
  let activeGaleriType = "Semua";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getInitials(name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function openModal(title, htmlContent) {
    const backdrop = document.getElementById("modalBackdrop");
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = htmlContent;
    backdrop.hidden = false;
    refreshIcons();
  }

  function closeModal() {
    const backdrop = document.getElementById("modalBackdrop");
    backdrop.hidden = true;
  }

  function renderStats() {
    const el = document.getElementById("heroStats");
    el.innerHTML = data.stats
      .map(
        (item) => `
        <div class="stat-item">
          <strong>${escapeHtml(item.value)}</strong>
          <span>${escapeHtml(item.label)}</span>
        </div>`
      )
      .join("");
  }

  function renderTentang() {
    document.getElementById("visiText").textContent = data.profil.visi;
    document.getElementById("misiList").innerHTML = data.profil.misi
      .map((m) => `<li>${escapeHtml(m)}</li>`)
      .join("");
    document.getElementById("tugasList").innerHTML = data.profil.tugas
      .map(
        (t) => `
        <div class="duty-card">
          <div class="duty-num">TUGAS ${escapeHtml(t.nomor)}</div>
          <h3>${escapeHtml(t.judul)}</h3>
          <p>${escapeHtml(t.deskripsi)}</p>
        </div>`
      )
      .join("");
    const pembinaEl = document.getElementById("pembinaList");
    if (pembinaEl && Array.isArray(data.profil.pembina)) {
      pembinaEl.innerHTML = data.profil.pembina.map((p) => `<li>${escapeHtml(p)}</li>`).join("");
    }
    const hukumEl = document.getElementById("dasarHukumList");
    if (hukumEl && Array.isArray(data.profil.dasarHukum)) {
      hukumEl.innerHTML = data.profil.dasarHukum.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    }
  }

  function renderStruktur() {
    document.getElementById("strukturGrid").innerHTML = data.struktur
      .map(
        (s) => `
        <article class="card struktur-card">
          <span class="struktur-role">${escapeHtml(s.peran)}</span>
          <h3>${escapeHtml(s.nama)}</h3>
          <p>${escapeHtml(s.deskripsi)}</p>
          <div class="struktur-focus"><strong>Fokus:</strong> ${escapeHtml(s.fokus)}</div>
        </article>`
      )
      .join("");
  }

  function getCurrentAnggotaList() {
    if (anggotaMode === "lama" && Array.isArray(data.pengurusLama)) {
      const found = data.pengurusLama.find((item) => item.masaBakti === selectedMasaBakti);
      return found ? found.anggota : [];
    }
    return data.anggota;
  }

  function renderAnggotaHeader() {
    const eyebrow = document.getElementById("anggotaEyebrow");
    const title = document.getElementById("anggotaTitle");
    const subtitle = document.getElementById("anggotaSubtitle");
    const masaBaktiBar = document.getElementById("masaBaktiBar");

    if (anggotaMode === "lama") {
      eyebrow.textContent = `Arsip Pengurus Lama • ${selectedMasaBakti}`;
      title.textContent = `Daftar Pengurus MPK Masa Bakti ${selectedMasaBakti}`;
      subtitle.textContent =
        "Arsip struktur kepengurusan Majelis Perwakilan Kelas SMKN 1 Purwokerto dari periode sebelumnya.";
      masaBaktiBar.hidden = false;
    } else {
      eyebrow.textContent = "Pengurus Aktif";
      title.textContent = "Daftar Anggota MPK";
      subtitle.textContent =
        "Perwakilan siswa yang bertugas di Badan Pengurus Harian dan Komisi MPK SMKN 1 Purwokerto.";
      masaBaktiBar.hidden = true;
    }
  }

  function renderMasaBaktiPills() {
    const container = document.getElementById("masaBaktiPills");
    if (!container || !Array.isArray(data.pengurusLama)) return;

    container.innerHTML = data.pengurusLama
      .map(
        (item) => `
        <button class="pill-btn ${item.masaBakti === selectedMasaBakti ? "active" : ""}" data-masa="${escapeHtml(item.masaBakti)}" type="button">
          ${escapeHtml(item.masaBakti)}
        </button>`
      )
      .join("");

    container.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedMasaBakti = btn.dataset.masa;
        activeKomisi = "Semua";
        renderAnggotaHeader();
        renderMasaBaktiPills();
        renderAnggotaFilters();
        renderAnggota();
      });
    });
  }

  function setupArchiveSwitcher() {
    const tabAktif = document.getElementById("tabPengurusAktif");
    const tabLama = document.getElementById("tabPengurusLama");
    if (!tabAktif || !tabLama) return;

    const switchMode = (mode) => {
      anggotaMode = mode;
      activeKomisi = "Semua";
      tabAktif.classList.toggle("active", mode === "aktif");
      tabLama.classList.toggle("active", mode === "lama");
      tabAktif.setAttribute("aria-selected", String(mode === "aktif"));
      tabLama.setAttribute("aria-selected", String(mode === "lama"));
      renderAnggotaHeader();
      renderMasaBaktiPills();
      renderAnggotaFilters();
      renderAnggota();
    };

    tabAktif.addEventListener("click", () => switchMode("aktif"));
    tabLama.addEventListener("click", () => switchMode("lama"));
  }

  function renderAnggotaFilters() {
    const currentList = getCurrentAnggotaList();
    const komisiList = ["Semua", ...new Set(currentList.map((a) => a.komisi))];
    if (!komisiList.includes(activeKomisi)) {
      activeKomisi = "Semua";
    }
    const container = document.getElementById("anggotaFilters");
    container.innerHTML = komisiList
      .map(
        (k) => `
        <button class="pill-btn ${k === activeKomisi ? "active" : ""}" data-komisi="${escapeHtml(k)}">
          ${escapeHtml(k)}
        </button>`
      )
      .join("");

    container.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeKomisi = btn.dataset.komisi;
        renderAnggotaFilters();
        renderAnggota();
      });
    });
  }

  function renderAnggota() {
    const q = anggotaQuery.trim().toLowerCase();
    const currentList = getCurrentAnggotaList();
    const filtered = currentList.filter((a) => {
      const matchKomisi = activeKomisi === "Semua" || a.komisi === activeKomisi;
      const matchQuery =
        !q ||
        a.nama.toLowerCase().includes(q) ||
        a.jabatan.toLowerCase().includes(q) ||
        a.kelas.toLowerCase().includes(q);
      return matchKomisi && matchQuery;
    });

    const grid = document.getElementById("anggotaGrid");
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state">Tidak ada anggota yang sesuai dengan pencarian.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((a, idx) => {
        const mediaSrc = a.foto ? encodeURI(a.foto) : "";
        const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(a.foto || "");
        let avatarContent = escapeHtml(getInitials(a.nama));

        if (mediaSrc) {
          avatarContent = isVideo
            ? `<video src="${escapeHtml(mediaSrc)}" autoplay loop muted playsinline onerror="this.parentElement.textContent='${escapeHtml(getInitials(a.nama))}'"></video>`
            : `<img src="${escapeHtml(mediaSrc)}" alt="${escapeHtml(a.nama)}" onerror="this.parentElement.textContent='${escapeHtml(getInitials(a.nama))}'" />`;
        }

        return `
          <article class="member-card ${mediaSrc ? "has-media" : ""}" ${mediaSrc ? `data-member-index="${idx}" tabindex="0" role="button"` : ""}>
            <div class="member-avatar">${avatarContent}</div>
            <h3 class="member-name">${escapeHtml(a.nama)}</h3>
            <div class="member-role">${escapeHtml(a.jabatan)}</div>
            <div class="member-meta">${escapeHtml(a.komisi)} &bull; ${escapeHtml(a.kelas)}</div>
          </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-member-index]").forEach((card) => {
      const openMemberModal = () => {
        const m = filtered[Number(card.dataset.memberIndex)];
        if (!m || !m.foto) return;
        const mediaSrc = encodeURI(m.foto);
        const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(m.foto);
        const mediaHtml = isVideo
          ? `<video src="${escapeHtml(mediaSrc)}" controls autoplay loop playsinline style="width:100%;max-height:420px;border-radius:12px;background:#0f172a;"></video>`
          : `<img src="${escapeHtml(mediaSrc)}" alt="${escapeHtml(m.nama)}" style="width:100%;max-height:420px;object-fit:contain;border-radius:12px;" />`;

        openModal(
          m.nama,
          `
          <p class="berita-meta">
            <span class="badge">${escapeHtml(m.jabatan)}</span>
            <span>${escapeHtml(m.komisi)} &bull; ${escapeHtml(m.kelas)}</span>
          </p>
          ${mediaHtml}
          `
        );
      };

      card.addEventListener("click", openMemberModal);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openMemberModal();
        }
      });
    });
  }

  function statusBadgeClass(status) {
    if (status === "Selesai" || status === "Terlaksana") return "badge-success";
    if (status === "Berjalan") return "badge-info";
    return "badge-warning";
  }

  function renderProkerFilters() {
    const statuses = ["Semua", ...new Set(data.proker.map((p) => p.status))];
    const container = document.getElementById("prokerFilters");
    container.innerHTML = statuses
      .map(
        (s) => `
        <button class="pill-btn ${s === activeProkerStatus ? "active" : ""}" data-status="${escapeHtml(s)}">
          ${escapeHtml(s)}
        </button>`
      )
      .join("");

    container.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeProkerStatus = btn.dataset.status;
        renderProkerFilters();
        renderProker();
      });
    });
  }

  function renderProker() {
    const filtered = data.proker.filter(
      (p) => activeProkerStatus === "Semua" || p.status === activeProkerStatus
    );
    const grid = document.getElementById("prokerGrid");
    grid.innerHTML = filtered
      .map(
        (p, idx) => `
        <article class="card proker-card">
          <div>
            ${
              p.foto
                ? `<div class="card-media"><img src="${escapeHtml(encodeURI(p.foto))}" alt="${escapeHtml(p.judul)}" loading="lazy" /></div>`
                : ""
            }
            <div class="proker-top">
              <span class="proker-komisi">${escapeHtml(p.komisi)}</span>
              <span class="badge ${statusBadgeClass(p.status)}">${escapeHtml(p.status)}</span>
            </div>
            <h3>${escapeHtml(p.judul)}</h3>
            <p>${escapeHtml(p.deskripsi)}</p>
          </div>
          <div class="proker-footer">
            <span>Jadwal: ${escapeHtml(p.jadwal)}</span>
            ${
              p.foto
                ? `<button class="btn-link" type="button" data-proker-index="${idx}">Lihat Foto</button>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");

    grid.querySelectorAll("[data-proker-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = filtered[Number(btn.dataset.prokerIndex)];
        if (!p) return;
        openModal(
          p.judul,
          `
          <p class="berita-meta">
            <span class="badge ${statusBadgeClass(p.status)}">${escapeHtml(p.status)}</span>
            <span>${escapeHtml(p.komisi)} &bull; ${escapeHtml(p.jadwal)}</span>
          </p>
          ${
            p.foto
              ? `<img src="${escapeHtml(encodeURI(p.foto))}" alt="${escapeHtml(p.judul)}" style="width:100%;max-height:380px;object-fit:cover;border-radius:10px;margin-bottom:1rem;" />`
              : ""
          }
          <p>${escapeHtml(p.deskripsi)}</p>
          `
        );
      });
    });
  }

  function renderKalender() {
    document.getElementById("kalenderList").innerHTML = data.kalender
      .map(
        (k) => `
        <div class="timeline-item">
          <div class="timeline-date">${escapeHtml(k.tanggal)}</div>
          <div class="timeline-info">
            <h3>${escapeHtml(k.judul)}</h3>
            <p>${escapeHtml(k.deskripsi)}</p>
          </div>
          <span class="badge">${escapeHtml(k.kategori)}</span>
        </div>`
      )
      .join("");
  }

  function renderBerita() {
    const grid = document.getElementById("beritaGrid");
    grid.innerHTML = data.berita
      .map(
        (b, idx) => `
        <article class="card berita-card">
          <div>
            ${
              b.foto
                ? `<div class="card-media"><img src="${escapeHtml(encodeURI(b.foto))}" alt="${escapeHtml(b.judul)}" loading="lazy" /></div>`
                : ""
            }
            <div class="berita-meta">
              <span class="badge">${escapeHtml(b.kategori)}</span>
              <span>${escapeHtml(b.tanggal)}</span>
            </div>
            <h3>${escapeHtml(b.judul)}</h3>
            <p>${escapeHtml(b.ringkasan)}</p>
          </div>
          <button class="btn btn-secondary" data-berita-index="${idx}">
            Baca Selengkapnya
          </button>
        </article>`
      )
      .join("");

    grid.querySelectorAll("[data-berita-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = data.berita[Number(btn.dataset.beritaIndex)];
        openModal(
          b.judul,
          `
          <p class="berita-meta">
            <span class="badge">${escapeHtml(b.kategori)}</span>
            <span>${escapeHtml(b.tanggal)}</span>
          </p>
          ${
            b.foto
              ? `<img src="${escapeHtml(encodeURI(b.foto))}" alt="${escapeHtml(b.judul)}" style="width:100%;max-height:380px;object-fit:cover;border-radius:10px;margin-bottom:1rem;" />`
              : ""
          }
          <p>${escapeHtml(b.isi)}</p>
          `
        );
      });
    });
  }

  function renderGaleriFilters() {
    const types = ["Semua", ...new Set(data.galeri.map((g) => g.tipe))];
    const container = document.getElementById("galeriFilters");
    container.innerHTML = types
      .map(
        (t) => `
        <button class="pill-btn ${t === activeGaleriType ? "active" : ""}" data-type="${escapeHtml(t)}">
          ${escapeHtml(t)}
        </button>`
      )
      .join("");

    container.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGaleriType = btn.dataset.type;
        renderGaleriFilters();
        renderGaleri();
      });
    });
  }

  function renderGaleri() {
    const filtered = data.galeri.filter(
      (g) => activeGaleriType === "Semua" || g.tipe === activeGaleriType
    );
    const grid = document.getElementById("galeriGrid");
    grid.innerHTML = filtered
      .map(
        (g, idx) => `
        <div class="galeri-item" data-galeri-index="${idx}" tabindex="0" role="button">
          <div class="galeri-thumb">
            ${
              g.src
                ? `<img src="${escapeHtml(encodeURI(g.src))}" alt="${escapeHtml(g.judul)}" loading="lazy" />`
                : `<i data-lucide="${g.tipe === "Video" ? "play-circle" : "image"}"></i>`
            }
            <span class="galeri-type">${escapeHtml(g.tipe)}</span>
          </div>
          <div class="galeri-caption">
            <h3>${escapeHtml(g.judul)}</h3>
            <span>${escapeHtml(g.keterangan)}</span>
          </div>
        </div>`
      )
      .join("");

    grid.querySelectorAll("[data-galeri-index]").forEach((card) => {
      const openItem = () => {
        const g = filtered[Number(card.dataset.galeriIndex)];
        openModal(
          g.judul,
          `
          <p><span class="badge">${escapeHtml(g.tipe)}</span></p>
          <p>${escapeHtml(g.keterangan)}</p>
          ${
            g.src
              ? `<img src="${escapeHtml(encodeURI(g.src))}" alt="${escapeHtml(g.judul)}" style="border-radius:10px;width:100%;" />`
              : `<div class="empty-state">Dokumentasi siap ditampilkan setelah file media ditambahkan ke folder <code>foto/</code>.</div>`
          }
          `
        );
      };
      card.addEventListener("click", openItem);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openItem();
        }
      });
    });

    refreshIcons();
  }

  function loadAspirasi() {
    try {
      const saved = localStorage.getItem(STORAGE_ASPIRASI_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return [...data.aspirasiAwal];
  }

  function saveAspirasi(list) {
    try {
      localStorage.setItem(STORAGE_ASPIRASI_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function renderAspirasi() {
    const list = loadAspirasi();
    document.getElementById("ticketCount").textContent = `${list.length} Tiket`;
    document.getElementById("aspirasiList").innerHTML = list
      .map(
        (t) => `
        <div class="ticket-item">
          <div class="ticket-top">
            <span class="ticket-code">${escapeHtml(t.kode)}</span>
            <span class="badge badge-info">${escapeHtml(t.status)}</span>
          </div>
          <p>${escapeHtml(t.isi)}</p>
          <div class="ticket-meta">
            ${escapeHtml(t.nama)} (${escapeHtml(t.kelas)}) &bull; ${escapeHtml(t.kategori)} &bull; ${escapeHtml(t.waktu)}
          </div>
        </div>`
      )
      .join("");
  }

  function renderOprec() {
    document.getElementById("oprecSyarat").innerHTML = data.oprec.syarat
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");

    document.getElementById("oprecTahapan").innerHTML = data.oprec.tahapan
      .map(
        (t) => `
        <div class="oprec-step">
          <strong>${escapeHtml(t.tahap)}</strong>
          <span>${escapeHtml(t.jadwal)}</span>
        </div>`
      )
      .join("");
  }

  function renderKontak() {
    document.getElementById("kontakGrid").innerHTML = data.kontak
      .map(
        (c) => `
        <div class="card kontak-card">
          <div class="card-icon"><i data-lucide="${escapeHtml(c.ikon)}"></i></div>
          <div>
            <h3>${escapeHtml(c.judul)}</h3>
            <p>${escapeHtml(c.isi)}</p>
          </div>
        </div>`
      )
      .join("");
  }

  function setupForms() {
    const aspirasiForm = document.getElementById("aspirasiForm");
    aspirasiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("aspNama").value.trim();
      const kelas = document.getElementById("aspKelas").value.trim();
      const kategori = document.getElementById("aspKategori").value;
      const isi = document.getElementById("aspIsi").value.trim();

      if (!nama || !kelas || !isi) return;

      const list = loadAspirasi();
      const kode = `ASP-${101 + list.length}`;
      list.unshift({
        kode,
        nama,
        kelas,
        kategori,
        isi,
        status: "Diterima MPK",
        waktu: "Baru saja"
      });
      saveAspirasi(list);
      renderAspirasi();
      aspirasiForm.reset();
      showToast(`Aspirasi terkirim dengan kode tiket ${kode}`);
    });

    const oprecForm = document.getElementById("oprecForm");
    oprecForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entry = {
        nama: document.getElementById("oprecNama").value.trim(),
        kelas: document.getElementById("oprecKelas").value.trim(),
        wa: document.getElementById("oprecWa").value.trim(),
        komisi: document.getElementById("oprecKomisi").value,
        alasan: document.getElementById("oprecAlasan").value.trim(),
        waktu: new Date().toISOString()
      };

      try {
        const existing = JSON.parse(localStorage.getItem(STORAGE_OPREC_KEY) || "[]");
        existing.push(entry);
        localStorage.setItem(STORAGE_OPREC_KEY, JSON.stringify(existing));
      } catch (_) {}

      oprecForm.reset();
      showToast("Pendaftaran Open Recruitment berhasil dikirim!");
    });
  }

  function setupNavigation() {
    const navToggle = document.getElementById("navToggle");
    const navLinks = document.getElementById("navLinks");
    const links = Array.from(navLinks.querySelectorAll(".nav-link"));

    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    links.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    const sections = links
      .map((l) => document.querySelector(l.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              links.forEach((l) => {
                l.classList.toggle("active", l.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  function setupModalEvents() {
    const backdrop = document.getElementById("modalBackdrop");
    document.getElementById("modalClose").addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !backdrop.hidden) closeModal();
    });
  }

  function init() {
    document.getElementById("footerYear").textContent = new Date().getFullYear();

    renderStats();
    renderTentang();
    renderStruktur();
    setupArchiveSwitcher();
    renderAnggotaHeader();
    renderMasaBaktiPills();
    renderAnggotaFilters();
    renderAnggota();
    renderProkerFilters();
    renderProker();
    renderKalender();
    renderBerita();
    renderGaleriFilters();
    renderGaleri();
    renderAspirasi();
    renderOprec();
    renderKontak();

    document.getElementById("anggotaSearch").addEventListener("input", (e) => {
      anggotaQuery = e.target.value;
      renderAnggota();
    });

    setupForms();
    setupNavigation();
    setupModalEvents();
    refreshIcons();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
