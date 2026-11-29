// ============================================
// Konfigurasi Supabase (URL & anon key)
// ============================================
const SUPABASE_URL = "https://xynppboumzexuqvxnrjr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5bnBwYm91bXpleHVxdnhucmpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAwNzkwNjksImV4cCI6MjEwNTY1NTA2OX0.kXsPP5pUf3RU4YLkk-j4X4mAXxvU4FVGsI6v9Im4wLA";

// Jika library Supabase gagal dimuat (CDN diblokir/offline), supabaseClient = null
// supaya halaman tidak crash dan admin bisa menampilkan pesan yang jelas.
let supabaseClient = null;
try {
  if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
  } else {
    console.error("Library Supabase tidak termuat.");
  }
} catch (err) {
  console.error("Gagal membuat client Supabase:", err);
}
