document.getElementById("year") && (document.getElementById("year").textContent = new Date().getFullYear());

// ---------- Carousel geser (Layanan / Portofolio / Review) ----------

function initHscroll(el) {
  if (!el || el.dataset.hscrollInit) return;
  el.dataset.hscrollInit = "1";

  const wrap = el.closest(".hscroll-wrap");
  const leftBtn = wrap ? wrap.querySelector(".hscroll-arrow.left") : null;
  const rightBtn = wrap ? wrap.querySelector(".hscroll-arrow.right") : null;

  function updateArrows() {
    if (!leftBtn || !rightBtn) return;
    const maxScroll = el.scrollWidth - el.clientWidth - 2;
    const overflowing = el.scrollWidth > el.clientWidth + 2;
    leftBtn.style.display = overflowing ? "flex" : "none";
    rightBtn.style.display = overflowing ? "flex" : "none";
    leftBtn.disabled = el.scrollLeft <= 2;
    rightBtn.disabled = el.scrollLeft >= maxScroll;
  }

  // Drag-to-scroll pakai mouse
  let isDown = false, startX = 0, startScroll = 0, moved = false;

  el.addEventListener("mousedown", (e) => {
    isDown = true;
    moved = false;
    el.classList.add("dragging");
    startX = e.pageX;
    startScroll = el.scrollLeft;
  });
  window.addEventListener("mouseup", () => {
    isDown = false;
    el.classList.remove("dragging");
  });
  window.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const dx = e.pageX - startX;
    if (Math.abs(dx) > 4) moved = true;
    el.scrollLeft = startScroll - dx;
  });
  // Cegah klik kartu terpicu tepat setelah drag
  el.addEventListener("click", (e) => {
    if (moved) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  // Scroll roda mouse vertikal jadi horizontal
  el.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });

  el.addEventListener("scroll", updateArrows);
  window.addEventListener("resize", updateArrows);

  if (leftBtn) leftBtn.addEventListener("click", () => {
    el.scrollBy({ left: -el.clientWidth * 0.8, behavior: "smooth" });
  });
  if (rightBtn) rightBtn.addEventListener("click", () => {
    el.scrollBy({ left: el.clientWidth * 0.8, behavior: "smooth" });
  });

  // Cek ulang setelah konten dinamis (Supabase) selesai render
  const observer = new MutationObserver(updateArrows);
  observer.observe(el, { childList: true });

  updateArrows();
}

document.querySelectorAll(".hscroll").forEach(initHscroll);

// Nomor WA tujuan pemesanan (sama seperti di section Kontak)
const WA_NUMBER = "6289510579739";

function waLink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// ---------- Detail modal (shared) ----------

const detailOverlay = document.getElementById("detail-overlay");
const detailMediaWrap = document.getElementById("detail-media-wrap");
const detailBody = document.getElementById("detail-body");

function openDetail({ mediaHtml, bodyHtml }) {
  detailMediaWrap.innerHTML = mediaHtml || "";
  detailBody.innerHTML = bodyHtml;
  detailOverlay.classList.add("show");
}

function closeDetail() {
  detailOverlay.classList.remove("show");
  detailMediaWrap.innerHTML = "";
}

document.getElementById("detail-close").addEventListener("click", closeDetail);
detailOverlay.addEventListener("click", (e) => {
  if (e.target === detailOverlay) closeDetail();
});

// ---------- Services ----------

async function loadServices() {
  const listEl = document.getElementById("services-list");

  const { data, error } = await supabaseClient
    .from("services")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    listEl.innerHTML = `<div class="empty-state">Layanan belum bisa dimuat. Cek pengaturan Supabase.</div>`;
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Belum ada layanan ditambahkan.</div>`;
    return;
  }

  window.__allServices = data;

  listEl.innerHTML = data.map(service => `
    <div class="info-card" data-id="${service.id}">
      <div class="thumb">
        ${service.image_url
          ? `<img src="${escapeHtml(service.image_url)}" alt="${escapeHtml(service.title)}">`
          : `<div class="thumb-placeholder">Sisi Kreatif</div>`}
      </div>
      <div class="body">
        <span class="service-cat">${escapeHtml(service.category || "Layanan")}</span>
        <h3>${escapeHtml(service.title)}</h3>
        <p>${escapeHtml(service.description || "")}</p>
        ${service.price ? `<span class="service-price">${escapeHtml(service.price)}</span>` : ""}
        <a class="btn-konsultasi" href="${waLink(`Halo Sisi Kreatif, saya tertarik dengan layanan *${service.title}*${service.price ? " (" + service.price + ")" : ""}. Bisa konsultasi?`)}" target="_blank" rel="noopener" data-action="konsultasi">Konsultasikan Sekarang</a>
      </div>
    </div>
  `).join("");

  listEl.querySelectorAll(".info-card").forEach(card => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-action]")) return; // jangan buka detail kalau klik tombol aksi
      const service = data.find(s => s.id === card.dataset.id);
      openDetail({
        mediaHtml: service.image_url
          ? `<img class="detail-media" src="${escapeHtml(service.image_url)}" alt="${escapeHtml(service.title)}">`
          : "",
        bodyHtml: `
          <span class="service-cat">${escapeHtml(service.category || "Layanan")}</span>
          <h2>${escapeHtml(service.title)}</h2>
          <p>${escapeHtml(service.description || "")}</p>
          ${service.price ? `<span class="service-price">${escapeHtml(service.price)}</span>` : ""}
          <a class="btn-konsultasi" href="${waLink(`Halo Sisi Kreatif, saya tertarik dengan layanan *${service.title}*${service.price ? " (" + service.price + ")" : ""}. Bisa konsultasi?`)}" target="_blank" rel="noopener">Konsultasikan Sekarang</a>
        `
      });
    });
  });
}

// ---------- Portfolio ----------

async function loadPortfolio() {
  const listEl = document.getElementById("portfolio-list");

  const { data, error } = await supabaseClient
    .from("portfolios")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    listEl.innerHTML = `<div class="empty-state">Portofolio belum bisa dimuat.</div>`;
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Belum ada portofolio ditambahkan.</div>`;
    return;
  }

  listEl.innerHTML = data.map(item => `
    <div class="info-card" data-id="${item.id}">
      <div class="thumb">
        ${renderThumb(item)}
        <span class="media-badge">${mediaLabel(item.media_type)}</span>
      </div>
      <div class="body">
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description || "")}</p>
      </div>
    </div>
  `).join("");

  listEl.querySelectorAll(".info-card").forEach(card => {
    card.addEventListener("click", () => {
      const item = data.find(p => p.id === card.dataset.id);
      openDetail({
        mediaHtml: renderDetailMedia(item),
        bodyHtml: `
          <h2>${escapeHtml(item.title)}</h2>
          <p>${escapeHtml(item.description || "")}</p>
        `
      });
    });
  });
}

function mediaLabel(type) {
  if (type === "video") return "Video";
  if (type === "document") return "Dokumen";
  return "Gambar";
}

function renderThumb(item) {
  if (!item.media_url) return `<div class="thumb-placeholder">Sisi Kreatif</div>`;
  if (item.media_type === "image") {
    return `<img src="${escapeHtml(item.media_url)}" alt="${escapeHtml(item.title)}">`;
  }
  if (item.media_type === "video") {
    return `<video src="${escapeHtml(item.media_url)}" muted></video>`;
  }
  return `<div class="thumb-placeholder">📄 Dokumen</div>`;
}

function renderDetailMedia(item) {
  if (!item.media_url) return "";
  if (item.media_type === "image") {
    return `<img class="detail-media" src="${escapeHtml(item.media_url)}" alt="${escapeHtml(item.title)}">`;
  }
  if (item.media_type === "video") {
    return `<video class="detail-media" src="${escapeHtml(item.media_url)}" controls></video>`;
  }
  return `<div class="detail-media" style="display:flex;align-items:center;justify-content:center;">
    <a class="doc-link" href="${escapeHtml(item.media_url)}" target="_blank" rel="noopener">📄 Buka dokumen</a>
  </div>`;
}

// ---------- Reviews ----------

async function loadReviews() {
  const listEl = document.getElementById("review-list");

  const { data, error } = await supabaseClient
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    listEl.innerHTML = `<div class="empty-state">Review belum bisa dimuat.</div>`;
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Belum ada review.</div>`;
    return;
  }

  listEl.innerHTML = data.map(r => `
    <div class="review-card">
      <div class="review-stars">${"★".repeat(r.rating || 5)}${"☆".repeat(5 - (r.rating || 5))}</div>
      <p class="review-text">"${escapeHtml(r.review_text)}"</p>
      <div class="review-name">${escapeHtml(r.client_name)}</div>
    </div>
  `).join("");
}

loadServices();
loadPortfolio();
loadReviews();
