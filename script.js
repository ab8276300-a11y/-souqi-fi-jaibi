/* سوقي في جيبي - واجهة التطبيق */
const SUPABASE_URL = "https://tfbyehwegyfhrvsucbsc.supabase.co";
const SUPABASE_KEY = "sb_publishable_qL3IGFm9uDVFje8kqbSuFg_a3WtYAlm";
const client = window.supabase?.createClient ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
let authMode = "signup";
let currentUser = null;
let activeCategory = "";

const $ = (id) => document.getElementById(id);
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.remove("hidden");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.add("hidden"), 3500);
}
function openModal(id) { $(id).classList.remove("hidden"); }
function closeModal(id) { $(id).classList.add("hidden"); }
function setAuthMode(mode) {
  authMode = mode;
  $("auth-title").textContent = mode === "signup" ? "إنشاء حساب جديد" : "تسجيل الدخول";
  $("name-label").classList.toggle("hidden", mode !== "signup");
  $("auth-name").classList.toggle("hidden", mode !== "signup");
  $("auth-name").required = mode === "signup";
  $("auth-password").autocomplete = mode === "signup" ? "new-password" : "current-password";
  $("auth-submit").textContent = mode === "signup" ? "إنشاء الحساب" : "تسجيل الدخول";
  $("switch-auth").innerHTML = mode === "signup"
    ? 'عندك حساب؟ <button type="button" id="switch-auth-button">سجّل دخول</button>'
    : 'ما عندك حساب؟ <button type="button" id="switch-auth-button">أنشئ حساباً</button>';
  $("switch-auth-button").addEventListener("click", () => setAuthMode(mode === "signup" ? "login" : "signup"));
  $("auth-message").textContent = "";
}
function redirectUrl() {
  const native = window.Capacitor?.isNativePlatform?.();
  return native ? "com.souqifijaibi.app://auth/callback" : window.location.origin + window.location.pathname;
}
async function submitAuth(event) {
  event.preventDefault();
  if (!client) { $("auth-message").textContent = "تعذر الاتصال بخدمة الحسابات. حاول لاحقاً."; return; }
  const email = $("auth-email").value.trim();
  const password = $("auth-password").value;
  const button = $("auth-submit");
  button.disabled = true;
  $("auth-message").textContent = "جارٍ تنفيذ الطلب...";
  try {
    if (authMode === "signup") {
      const { data, error } = await client.auth.signUp({
        email, password,
        options: {
          data: { full_name: $("auth-name").value.trim() },
          emailRedirectTo: redirectUrl()
        }
      });
      if (error) throw error;
      if (data.session) {
        $("auth-message").textContent = "تم إنشاء الحساب وتسجيل الدخول.";
        closeModal("auth-modal");
      } else {
        $("auth-message").textContent = "أرسلنا رابط تأكيد إلى بريدك الإلكتروني. افتح الرابط لإكمال التسجيل والعودة إلى سوقي في جيبي.";
      }
    } else {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      closeModal("auth-modal");
      toast("مرحباً بعودتك إلى سوقي في جيبي");
    }
  } catch (error) {
    $("auth-message").textContent = error.message || "تعذر إكمال العملية. حاول مرة أخرى.";
  } finally { button.disabled = false; }
}
async function refreshUser() {
  if (!client) return;
  const { data } = await client.auth.getUser();
  currentUser = data.user || null;
  $("login-open").classList.toggle("hidden", !!currentUser);
  $("signup-open").classList.toggle("hidden", !!currentUser);
  $("profile-open").classList.toggle("hidden", !currentUser);
  if (currentUser) $("profile-email").textContent = currentUser.email || "";
}
async function loadListings() {
  const root = $("listing-grid");
  if (!client) return;
  const { data, error } = await client.from("products")
    .select("id,name,description,price_sdg,image_url,category,city,created_at")
    .eq("status", "published").order("created_at", { ascending: false }).limit(24);
  if (error) {
    root.innerHTML = '<div class="empty-state"><span>✧</span><b>سيتم عرض الإعلانات بعد تجهيز قاعدة بيانات السوق</b><p>واجهة السوق الجديدة جاهزة، ويجري إعداد خدمات النشر والمنتجات.</p></div>';
    return;
  }
  if (!data?.length) {
    root.innerHTML = '<div class="empty-state"><span>✧</span><b>لا توجد إعلانات منشورة حالياً</b><p>كن أول من يضيف إعلاناً إلى سوقي في جيبي.</p></div>';
    return;
  }
  root.innerHTML = data.map(item => {
    const image = item.image_url ? '<img src="' + escapeText(item.image_url) + '" alt="" loading="lazy">' : '<div class="listing-placeholder">🛍️</div>';
    return '<article class="listing-card">' + image + '<div class="listing-info"><small>' + escapeText(item.category || "إعلان") + ' · ' + escapeText(item.city || "السودان") + '</small><b>' + escapeText(item.name) + '</b><strong>' + Number(item.price_sdg || 0).toLocaleString("ar-SD") + ' ج.س</strong></div></article>';
  }).join("");
}
function escapeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function applySearch() {
  const term = $("search-input").value.trim();
  toast(term ? "سيتم البحث عن: " + term : "اكتب اسم المنتج للبحث");
}
function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll(".category").forEach(button => button.classList.toggle("selected", button.dataset.category === category));
  toast("القسم المختار: " + category + " — ستظهر نتائجه عند تفعيل قاعدة الإعلانات");
}
function openAccount() {
  if (!currentUser) { setAuthMode("login"); openModal("auth-modal"); return; }
  openModal("profile-modal");
}
async function logout() {
  if (!client) return;
  const { error } = await client.auth.signOut();
  if (error) { toast(error.message); return; }
  currentUser = null;
  closeModal("profile-modal");
  await refreshUser();
  toast("تم تسجيل الخروج");
}
async function publishAction() {
  if (!currentUser) {
    setAuthMode("signup");
    openModal("auth-modal");
    toast("أنشئ حسابك أولاً حتى تتمكن من النشر");
    return;
  }
  $("publish-message").textContent = "";
  $("publish-form").reset();
  openModal("publish-modal");
  const { data } = await client.from("profiles").select("free_posts_remaining").eq("id", currentUser.id).maybeSingle();
  const remaining = data?.free_posts_remaining ?? 5;
  $("quota-label").textContent = remaining > 0
    ? "متبقي لك " + remaining + " من إعلاناتك المجانية الخمسة."
    : "استهلكت إعلاناتك المجانية. يلزم اشتراك نشط للنشر.";
}
async function loadMyListings() {
  $("my-listings-content").textContent = "جارٍ تحميل إعلاناتك...";
  openModal("listings-modal");
  const { data, error } = await client.from("products")
    .select("id,name,price_sdg,status,created_at")
    .eq("seller_id", currentUser.id).order("created_at", { ascending: false }).limit(50);
  if (error) { $("my-listings-content").textContent = "تعذر تحميل الإعلانات: " + error.message; return; }
  if (!data?.length) { $("my-listings-content").innerHTML = '<div class="empty-state"><b>ما عندك إعلانات لحدي الآن</b><p>ابدأ بإضافة أول إعلان للسوق.</p></div>'; return; }
  const labels = { pending:"بانتظار المراجعة", published:"منشور", rejected:"مرفوض", hidden:"مخفي", draft:"مسودة" };
  $("my-listings-content").innerHTML = data.map(item =>
    '<article class="my-listing"><div><b>' + escapeText(item.name) + '</b><small>' + new Date(item.created_at).toLocaleDateString("ar-SD") + '</small></div><span class="status-pill">' + (labels[item.status] || "قيد المراجعة") + '</span><strong>' + Number(item.price_sdg).toLocaleString("ar-SD") + ' ج.س</strong></article>'
  ).join("");
}
async function loadPlans() {
  $("plans-content").textContent = "جارٍ تحميل الباقات...";
  openModal("plans-modal");
  const { data, error } = await client.from("subscription_plans")
    .select("id,name,duration_months,price_sdg,monthly_posts").eq("active", true).order("duration_months");
  if (error) { $("plans-content").textContent = "تعذر تحميل الباقات: " + error.message; return; }
  $("plans-content").innerHTML = (data || []).map(plan =>
    '<article class="plan-card"><b>' + escapeText(plan.name) + '</b><strong>' + Number(plan.price_sdg).toLocaleString("ar-SD") + ' ج.س</strong><small>' + plan.duration_months + ' شهر · ' + plan.monthly_posts + ' إعلان شهرياً</small></article>'
  ).join("") || "لا توجد باقات متاحة حالياً.";
}
async function submitListing(event) {
  event.preventDefault();
  if (!currentUser) { closeModal("publish-modal"); setAuthMode("login"); openModal("auth-modal"); return; }
  const button = $("publish-submit");
  const message = $("publish-message");
  button.disabled = true;
  message.textContent = "جارٍ رفع الإعلان...";
  let imageUrl = null;
  try {
    const file = $("listing-image").files[0];
    if (file) {
      if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
        throw new Error("الصورة يجب أن تكون JPG أو PNG أو WEBP وبحجم لا يتجاوز 5 ميغابايت.");
      }
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = currentUser.id + "/" + crypto.randomUUID() + "." + ext;
      const { error: uploadError } = await client.storage.from("product-images").upload(path, file, { contentType:file.type, upsert:false });
      if (uploadError) throw uploadError;
      imageUrl = client.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await client.from("products").insert({
      seller_id: currentUser.id,
      name: $("listing-name").value.trim(),
      category: $("listing-category").value,
      price_sdg: Number($("listing-price").value),
      city: $("listing-city").value.trim(),
      condition: $("listing-condition").value,
      contact_phone: $("listing-phone").value.trim(),
      description: $("listing-description").value.trim(),
      image_url: imageUrl,
      status: "pending"
    });
    if (error) throw error;
    message.textContent = "وصل إعلانك للمراجعة. سيظهر في السوق بعد موافقة الإدارة.";
    toast("تم إرسال إعلانك للمراجعة");
    $("publish-form").reset();
    await loadListings();
    setTimeout(() => closeModal("publish-modal"), 1400);
  } catch (error) {
    message.textContent = error.message || "تعذر إرسال الإعلان.";
    if (/إعلاناتك المجانية|رصيد النشر|اشتراك/.test(message.textContent)) {
      closeModal("publish-modal");
      await loadPlans();
    }
  } finally { button.disabled = false; }
}
function toggleTheme() {
  const enabled = document.body.classList.toggle("dark");
  $("theme-toggle").textContent = enabled ? "☀" : "☾";
  try { localStorage.setItem("souqi-theme", enabled ? "dark" : "light"); } catch {}
}
document.addEventListener("DOMContentLoaded", async () => {
  $("year").textContent = new Date().getFullYear();
  $("login-open").addEventListener("click", () => { setAuthMode("login"); openModal("auth-modal"); });
  $("signup-open").addEventListener("click", () => { setAuthMode("signup"); openModal("auth-modal"); });
  $("profile-open").addEventListener("click", openAccount);
  $("auth-form").addEventListener("submit", submitAuth);
  $("switch-auth-button").addEventListener("click", () => setAuthMode("login"));
  $("publish-open").addEventListener("click", publishAction);\n  $("publish-form").addEventListener("submit", submitListing);
  $("logout-button").addEventListener("click", logout);
  $("my-listings").addEventListener("click", loadMyListings);
  $("my-subscriptions").addEventListener("click", loadPlans);
  $("settings-open").addEventListener("click", () => toast("إعدادات المظهر متاحة من زر الهلال أعلى الصفحة"));
  $("theme-toggle").addEventListener("click", toggleTheme);
  $("search-button").addEventListener("click", applySearch);
  $("search-input").addEventListener("keydown", e => { if (e.key === "Enter") applySearch(); });
  $("clear-filter").addEventListener("click", () => { activeCategory = ""; document.querySelectorAll(".category").forEach(x => x.classList.remove("selected")); loadListings(); });
  document.querySelectorAll(".category").forEach(button => button.addEventListener("click", () => setCategory(button.dataset.category)));
  document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => closeModal(button.dataset.close)));
  document.querySelectorAll(".modal").forEach(modal => modal.addEventListener("click", e => { if (e.target === modal) closeModal(modal.id); }));
  document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(x => x.classList.remove("active"));
    button.classList.add("active");
    if (button.dataset.go === "search") $("search-input").focus();
    if (button.dataset.go === "publish") publishAction();
    if (button.dataset.go === "account") openAccount();
    if (button.dataset.go === "home") window.scrollTo({ top: 0, behavior: "smooth" });
  }));
  try { if (localStorage.getItem("souqi-theme") === "dark") document.body.classList.add("dark"); } catch {}
  if (client) {
    await refreshUser();
    client.auth.onAuthStateChange(() => { setTimeout(refreshUser, 0); });
    await loadListings();
  } else {
    $("listing-grid").innerHTML = '<div class="empty-state"><b>تعذر الاتصال بخدمة التطبيق</b><p>تحقق من اتصال الإنترنت ثم أعد المحاولة.</p></div>';
  }
  const hash = window.location.hash;
  if (hash.includes("access_token") || hash.includes("error_description")) {
    $("auth-message").textContent = hash.includes("access_token") ? "وصلت إلى رابط التأكيد. جارٍ التحقق من الحساب..." : "تعذر تأكيد البريد. افتح رابطاً جديداً من رسالة البريد.";
    setAuthMode("login");
    openModal("auth-modal");
  }
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
});
