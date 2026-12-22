// ============================================
// MODE MAINTENANCE
// --------------------------------------------
// Saat sedang update web:  ubah MAINTENANCE_ON menjadi true
// Setelah selesai update:  ubah kembali menjadi false
// Lalu commit & push seperti biasa.
//
// Admin tetap bisa melihat web asli dengan membuka:
//   https://sisikreatif.web.id/?preview=1
// (halaman admin.html tidak terpengaruh)
// ============================================
const MAINTENANCE_ON = false;

(function () {
  if (!MAINTENANCE_ON) return;

  // Bypass untuk pemilik web (berlaku selama tab browser dibuka)
  try {
    if (new URLSearchParams(location.search).get("preview") === "1") {
      sessionStorage.setItem("sk_preview", "1");
    }
    if (sessionStorage.getItem("sk_preview") === "1") return;
  } catch (e) {}

  var css = ''
    + 'html,body{overflow:hidden!important;height:100%}'
    + '#sk-maint{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;'
    + 'padding:24px;background:#0A1A2F;color:#F3F6FA;text-align:center;'
    + 'font-family:"General Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'
    + '#sk-maint .box{max-width:520px}'
    + '#sk-maint .logo{font-size:1.5rem;font-weight:700;letter-spacing:.08em;margin-bottom:28px}'
    + '#sk-maint .logo span{color:#F59E0B}'
    + '#sk-maint .icon{font-size:3rem;margin-bottom:12px}'
    + '#sk-maint h1{font-size:1.9rem;margin:0 0 12px;line-height:1.25}'
    + '#sk-maint p{color:#A9BAD1;line-height:1.65;margin:0 0 24px}'
    + '#sk-maint a{display:inline-block;padding:12px 22px;border-radius:10px;background:#F59E0B;color:#0A1A2F;'
    + 'font-weight:600;text-decoration:none}';

  var html = ''
    + '<div class="box">'
    + '<div class="logo">SISI <span>KREATIF</span></div>'
    + '<div class="icon">🛠️</div>'
    + '<h1>Website sedang dalam perawatan</h1>'
    + '<p>Kami sedang memperbarui website untuk memberikan pengalaman yang lebih baik. '
    + 'Silakan kembali beberapa saat lagi.</p>'
    + '<a href="https://wa.me/6289510579739" target="_blank" rel="noopener">Hubungi via WhatsApp</a>'
    + '</div>';

  function show() {
    if (document.getElementById("sk-maint")) return;
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    var el = document.createElement("div");
    el.id = "sk-maint";
    el.setAttribute("role", "alert");
    el.innerHTML = html;
    document.body.appendChild(el);
    // hentikan video latar agar tidak boros kuota pengunjung
    document.querySelectorAll("video").forEach(function (v) { try { v.pause(); } catch (e) {} });
  }

  if (document.body) show();
  else document.addEventListener("DOMContentLoaded", show);
})();
