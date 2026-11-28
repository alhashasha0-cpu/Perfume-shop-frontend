// ========= عدّل هذا الرقم =========
// اكتب رقمك بصيغة دولية بدون + أو مسافات. مثال الأردن: 9627XXXXXXXX
const WHATSAPP_NUMBER = "962795779029";

// UI init
// UI init (آمن)
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const waEl = document.getElementById("waNumber");
if (waEl) waEl.textContent = "+" + WHATSAPP_NUMBER;

const cartCountEl = document.getElementById("cartCount");
function updateCart(){
  if (cartCountEl) cartCountEl.textContent = cart.length + " منتجات";
}

// Cart demo
const CART_KEY = "my_cart_v1";

function loadCart(){
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function formatMoney(n){
  return (Math.round(n * 100) / 100).toFixed(2) + " JOD";
}

document.addEventListener("DOMContentLoaded", () => {
  const cartBtn = document.getElementById("cartBtn");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartClose = document.getElementById("cartClose");
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const cartCount = document.getElementById("cartCount");
  const clearCartBtn = document.getElementById("clearCart");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutNote = document.getElementById("checkoutNote");

  // لو صفحة ثانية ما فيها واجهة السلة، بس خلّي التخزين يشتغل بدون أخطاء
  const hasUI = !!(cartItems && cartTotal);

  function openCart(){
    if(!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("show");
    cartDrawer.setAttribute("aria-hidden", "false");
  }
  function closeCart(){
    if(!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("show");
    cartDrawer.setAttribute("aria-hidden", "true");
  }

  if(cartBtn) cartBtn.addEventListener("click", (e) => { e.preventDefault(); openCart(); });
  if(cartClose) cartClose.addEventListener("click", closeCart);
  if(cartBackdrop) cartBackdrop.addEventListener("click", closeCart);

  function renderCart(){
    const cart = loadCart();

    // تحديث العداد (حتى لو ما في UI كاملة)
    if(cartCount){
      const count = cart.reduce((s, x) => s + (Number(x.qty) || 0), 0);
      cartCount.textContent = String(count);
    }

    if(!hasUI) return;

    if(cart.length === 0){
      cartItems.innerHTML = `<p style="color:#a7a7b8; padding:10px;">السلة فاضية.</p>`;
      cartTotal.textContent = formatMoney(0);
      return;
    }

    let total = 0;
    cartItems.innerHTML = cart.map(item => {
      const price = Number(item.price) || 0;
      const qty = Number(item.qty) || 1;
      total += price * qty;

      const thumb = item.img
        ? `<img src="${item.img}" alt="${item.name}">`
        : `🧴`;

      return `
        <div class="cart-item">
          <div class="cart-thumb">${thumb}</div>
          <div>
            <p class="cart-title">${item.name || "منتج"}</p>
            <p class="cart-sub">${formatMoney(price)} ${item.note ? "• " + item.note : ""}</p>

            <div class="cart-line">
              <div class="qty">
                <button type="button" data-act="dec" data-id="${item.id}">−</button>
                <span>${qty}</span>
                <button type="button" data-act="inc" data-id="${item.id}">+</button>
              </div>

              <button class="remove" type="button" data-act="remove" data-id="${item.id}">حذف</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    cartTotal.textContent = formatMoney(total);
  }

  function addToCart(item){
    // item لازم يكون object: {id, name, price, qty?, img?, note?}
    if(!item || !item.id) return;

    const cart = loadCart();
    const found = cart.find(x => x.id === item.id);

    if(found){
      found.qty = (Number(found.qty) || 0) + (Number(item.qty) || 1);
    }else{
      cart.push({
        id: String(item.id),
        name: item.name || "منتج",
        price: Number(item.price) || 0,
        qty: Number(item.qty) || 1,
        img: item.img || "",
        note: item.note || ""
      });
    }

    saveCart(cart);
    renderCart();
    openCart();
  }

  function updateQty(id, delta){
    const cart = loadCart();
    const it = cart.find(x => x.id === id);
    if(!it) return;

    it.qty = (Number(it.qty) || 0) + delta;

    if(it.qty <= 0){
      saveCart(cart.filter(x => x.id !== id));
    }else{
      saveCart(cart);
    }
    renderCart();
  }

  function removeItem(id){
    saveCart(loadCart().filter(x => x.id !== id));
    renderCart();
  }

  function clearCart(){
    saveCart([]);
    renderCart();
  }

  // أزرار + / - / حذف داخل السلة
  if(cartItems){
    cartItems.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if(!btn) return;

      const act = btn.dataset.act;
      const id = btn.dataset.id;
      if(!act || !id) return;

      if(act === "inc") updateQty(id, 1);
      if(act === "dec") updateQty(id, -1);
      if(act === "remove") removeItem(id);
    });
  }

 if(checkoutBtn){
  checkoutBtn.addEventListener("click", () => {
    const cart = loadCart();

    if(cart.length === 0){
      alert("السلة فاضية");
      return;
    }

    // 🧾 تجهيز نص الطلب
    let total = 0;
    const itemsText = cart.map((item, i) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.qty) || 1;
      const itemTotal = price * qty;
      total += itemTotal;

      return `${i + 1}) ${item.name}
الكمية: ${qty}
السعر: ${formatMoney(price)}
`;
    }).join("\n");

    const message = `
طلب جديد 

${itemsText}
------------------
المجموع الكلي: ${formatMoney(total)}
`;

    // 📱 رقم الواتساب (غيره لرقمك)
    const phone = "+962795779029"; // مثال: 96279XXXXXXX

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    // فتح واتساب
    window.open(url, "_blank");
  });
}


  // ✅ المهم: نخلي الدوال تشتغل من onclick داخل HTML
  window.addToCart = addToCart;
  window.clearCart = clearCart;

  renderCart();
});


// Prefill product
function prefill(productName){
  const input = document.getElementById("product");
  if(input) input.value = productName;
}

// WhatsApp helpers
function buildMessage(){
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const product = document.getElementById("product").value.trim();
  const msg = document.getElementById("msg").value.trim();

  const lines = [
    "طلب عطر من صفحة البراند",
    "الاسم: " + (name || "-"),
    "الهاتف: " + (phone || "-"),
    "العطر: " + (product || "-"),
    "ملاحظات: " + (msg || "-")
  ];

  if(cart.length){
    lines.push("السلة: " + cart.join("، "));
  }
  return lines.join("\n");
}

function openWhatsApp(){
  const text = encodeURIComponent("مرحبًا، بدي استفسر عن العطور المتوفرة.");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank");
}

function sendWhatsApp(e){
  e.preventDefault();
  const text = encodeURIComponent(buildMessage());
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank");
}

async function copyMessage(){
  const text = buildMessage();
  try{
    await navigator.clipboard.writeText(text);
    alert("تم نسخ الرسالة.");
  }catch{
    alert("تعذر النسخ. انسخها يدويًا من الحقول.");
  }
}

function subscribe(){
  const email = document.getElementById("newsletter").value.trim();
  const out = document.getElementById("subMsg");
  if(!email || !email.includes("@")){
    out.textContent = "اكتب بريد إلكتروني صحيح.";
    return;
  }
  out.textContent = "تم (تجريبي). اربطها لاحقًا بخدمة إرسال بريد.";
}
