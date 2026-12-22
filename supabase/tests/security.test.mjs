// اختبار الحماية والطلبات على قاعدة اختبار: node --env-file=.env.local supabase/tests/security.test.mjs
// لا تشغّله على قاعدة الإنتاج: ينشئ حسابات وطلبات تجريبية.
import { createClient } from "@supabase/supabase-js";
const U = process.env.NEXT_PUBLIC_SUPABASE_URL, K = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SK = process.env.SUPABASE_SECRET_KEY;
if (!/localhost|127\.0\.0\.1/.test(U)) throw new Error("هذا الاختبار للقاعدة المحلية فقط");
const mk = (k = K) => createClient(U, k, { auth: { persistSession: false } }); let bad = 0;
const t = (n, ok, x = "") => { if (!ok) bad++; console.log(ok ? "✓" : "✗ فشل", n, ok ? "" : JSON.stringify(x)); };
const adm = mk(SK), anon = mk(), as = {};
for (const r of ["owner", "content", "sales", "none"]) { const email = `${r}@test.local`; const { data, error } = await adm.auth.admin.createUser({ email, password: "Test-12345!", email_confirm: true }); if (error) throw error; if (r !== "owner" && r !== "none") await adm.from("profiles").update({ role: r }).eq("id", data.user.id); as[r] = mk(); await as[r].auth.signInWithPassword({ email, password: "Test-12345!" }); as[r].uid = data.user.id; }
const role = async r => (await adm.from("profiles").select("role").eq("id", as[r].uid).single()).data.role;
t("أول حساب هو المالك", await role("owner") === "owner"); t("الحساب التالي بلا صلاحية", await role("none") === null);
const P = { slug: "tst", name: "سير جري", price: 1000000, sale_price: 900000, qty: 5, sku: "T-1", category_id: "running" };
t("الزائر لا يضيف منتجاً", (await anon.from("products").insert(P)).error); t("حساب بلا دور لا يضيف منتجاً", (await as.none.from("products").insert(P)).error);
let r = await as.content.from("products").insert(P).select().single(); t("المحرر يضيف منتجاً", !r.error, r.error); const id = r.data.id;
t("4 صور مرفوضة", (await as.content.from("products").update({ images: ["a", "b", "c", "d"] }).eq("id", id)).error); t("خصم أعلى من السعر مرفوض", (await as.content.from("products").update({ sale_price: 2000000 }).eq("id", id)).error);
r = await as.content.rpc("save_offer", { p_id: null, p: { title: "عرض", percent: 20, products: [id] } }); t("حفظ عرض", !r.error, r.error); const off = r.data;
r = await anon.from("store_products").select("*").eq("id", id).single(); t("السعر النهائي من العرض", r.data?.now_price === 800000 && r.data.off === 20, r);
r = await anon.from("store_products").select("id").ilike("search", "%اجهزه الجري%"); t("بحث عربي بلا همزات", r.data?.length === 1, r);
r = await anon.rpc("place_order", { p: { name: "علي حسن", phone: "٠٧٧٠١٢٣٤٥٦٧", city: "كركوك", items: [{ id, q: 2, price: 1 }] } }); t("طلب الزائر بسعر القاعدة", r.data?.total === 1600000, r);
t("كمية أكبر من المخزون مرفوضة", /out_of_stock/.test((await anon.rpc("place_order", { p: { name: "علي", phone: "07701234567", items: [{ id, q: 9 }] } })).error?.message)); t("كمية سالبة مرفوضة", (await anon.rpc("place_order", { p: { name: "علي", phone: "07701234567", items: [{ id, q: -2 }] } })).error);
t("الزائر لا يقرأ الطلبات", !(await anon.from("orders").select()).data?.length); t("المحرر لا يقرأ الطلبات", !(await as.content.from("orders").select()).data?.length); t("بلا دور لا يقرأ العملاء", !(await as.none.from("customers").select()).data?.length);
r = await as.sales.from("orders").select("*, order_items(*)"); t("المبيعات تقرأ الطلب", r.data?.length === 1 && r.data[0].order_items.length === 1 && r.data[0].phone === "9647701234567", r); const oid = r.data[0].id;
const qty = async () => (await adm.from("products").select("qty").eq("id", id).single()).data.qty;
t("الزائر لا يغيّر حالة الطلب", (await anon.rpc("set_order_status", { p_id: oid, p_status: "done" })).error); t("المحرر لا يغيّر حالة الطلب", (await as.content.rpc("set_order_status", { p_id: oid, p_status: "done" })).error);
await as.sales.rpc("set_order_status", { p_id: oid, p_status: "prep" }); t("خصم المخزون", await qty() === 3); await as.sales.rpc("set_order_status", { p_id: oid, p_status: "ship" }); t("لا خصم مزدوج", await qty() === 3); await as.sales.rpc("set_order_status", { p_id: oid, p_status: "cancel" }); t("إعادة المخزون عند الإلغاء", await qty() === 5);
t("تعديل مباشر للطلب مرفوض", (await as.sales.from("orders").update({ total: 1 }).eq("id", oid)).error);
await anon.rpc("place_order", { p: { name: "علي", phone: "07701234567", items: [{ id, q: 1 }] } }); await anon.rpc("place_order", { p: { name: "علي", phone: "07701234567", items: [{ id, q: 1 }] } }); t("حد تكرار الطلبات", /rate/.test((await anon.rpc("place_order", { p: { name: "علي", phone: "07701234567", items: [{ id, q: 1 }] } })).error?.message));
r = await anon.rpc("send_message", { p: { name: "سارة", phone: "07701234567", subject: "سؤال", body: "نص الرسالة" } }); t("رسالة الزائر تُحفظ", !r.error, r.error); t("الزائر لا يقرأ الرسائل", !(await anon.from("messages").select()).data?.length); t("المبيعات تقرأ الرسائل", (await as.sales.from("messages").select()).data?.length === 1);
await as.content.from("pages").insert({ slug: "draft-x", title: "مسودة" }); t("المسودة مخفية عن الزوار", !(await anon.from("pages").select().eq("slug", "draft-x")).data?.length); t("المبيعات لا تعدّل الصفحات", !(await as.sales.from("pages").update({ title: "x" }).eq("slug", "about").select()).data?.length);
t("المحرر لا يعدّل الإعدادات", !(await as.content.from("settings").update({ data: {} }).eq("id", "site").select()).data?.length);
await as.sales.from("profiles").update({ role: "manager" }).eq("id", as.sales.uid); t("لا ترقية ذاتية", await role("sales") === "sales"); await as.owner.from("profiles").update({ role: "manager" }).eq("id", as.none.uid); t("المالك يمنح الأدوار", await role("none") === "manager"); await as.owner.from("profiles").update({ role: "sales" }).eq("id", as.owner.uid); t("المالك لا يفقد ملكيته", await role("owner") === "owner"); await as.owner.from("profiles").update({ role: "owner" }).eq("id", as.sales.uid); t("لا مالك ثانٍ", await role("sales") === "sales");
await adm.from("products").update({ active: false }).eq("id", id); t("المنتج المعطّل مخفي", !(await anon.from("store_products").select().eq("id", id)).data?.length);
await adm.from("orders").delete().neq("no", ""); await adm.from("customers").delete().neq("phone", ""); await adm.from("messages").delete().neq("name", ""); await adm.from("products").delete().eq("id", id); await adm.from("offers").delete().eq("id", off); await adm.from("pages").delete().eq("slug", "draft-x"); await adm.from("profiles").update({ role: null }).eq("id", as.none.uid);
console.log(bad ? `فشل ${bad}` : "كل الاختبارات ناجحة"); process.exit(bad ? 1 : 0);
