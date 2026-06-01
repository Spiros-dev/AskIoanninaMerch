/* =========================================================
   APP.JS — Views, event wiring, checkout flow
   ========================================================= */
const view = () => document.getElementById("view");
const fmt = n => n.toFixed(2).replace(".", ",") + " €";

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Header / account state ---------- */
function refreshHeader(){
  const u = Auth.currentUser();
  const link = document.getElementById("accountLink");
  const loginBtn = document.getElementById("loginBtn");
  if(u){
    link.style.display = "flex";
    document.getElementById("accountName").textContent = u.name;
    loginBtn.style.display = "none";
  } else {
    link.style.display = "none";
    loginBtn.style.display = "";
  }
}

/* ---------- VIEWS ---------- */
function viewHome(){
  view().innerHTML = `
    <section class="hero">
      <div>
        <h1>Ask Ioannina <span>Merch</span></h1>
        <p>Επίσημα προϊόντα της κοινότητας Ask Ioannina.</p>
        <a href="#/products" class="btn btn-primary">Δες τα προϊόντα →</a>
      </div>
    </section>
    <section class="section container">
      <h2 class="section-title">Δημοφιλή προϊόντα</h2>
      <p class="section-sub">Τα best-sellers μας</p>
      <div class="products" id="featured"></div>
    </section>`;
  renderProducts(document.getElementById("featured"), window.PRODUCTS.slice(0,4));
}

function viewProducts(){
  view().innerHTML = `
    <section class="section container">
      <h2 class="section-title">Όλα τα προϊόντα</h2>
      <p class="section-sub">${window.PRODUCTS.length} διαθέσιμα προϊόντα</p>
      <div class="products" id="all"></div>
    </section>`;
  renderProducts(document.getElementById("all"), window.PRODUCTS);
}

function renderProducts(box, list){
  box.innerHTML = list.map(p => `
    <div class="product-card" data-id="${p.id}">
      <div class="img"><img src="${p.image}" alt="${p.name}" loading="lazy"></div>
      <div class="info">
        <h3>${p.name}</h3>
        <div class="price">${fmt(p.price)}</div>
      </div>
    </div>`).join("");
  box.querySelectorAll(".product-card").forEach(card => {
    card.onclick = () => Router.go("/product/" + card.dataset.id);
  });
}

function viewProductDetail(params){
  const p = window.PRODUCTS.find(x => x.id === params[0]);
  if(!p){ view().innerHTML = "<div class='container section'><h2>Δεν βρέθηκε</h2></div>"; return; }
  view().innerHTML = `
    <section class="section container">
      <a href="#/products" class="back-btn">← Πίσω στα προϊόντα</a>
      <div class="detail">
        <div class="detail-img"><img src="${p.image}" alt="${p.name}"></div>
        <div class="detail-info">
          <span style="color:var(--muted);font-size:13px">${p.category}</span>
          <h1>${p.name}</h1>
          <div class="price-big">${fmt(p.price)}</div>
          <p class="desc">${p.description}</p>
          <div>
            <strong>Μέγεθος:</strong>
            <div class="size-row" id="sizeRow">
              ${p.sizes.map((s,i) => `<button data-s="${s}" class="${i===0?'active':''}">${s}</button>`).join("")}
            </div>
          </div>
          <div>
            <strong>Ποσότητα:</strong>
            <div class="qty-row">
              <button id="qDec">−</button>
              <input type="number" id="qty" value="1" min="1">
              <button id="qInc">+</button>
            </div>
          </div>
          <button class="btn btn-primary btn-block" id="addCart" style="margin-top:16px">Προσθήκη στο καλάθι 🛒</button>
        </div>
      </div>
    </section>`;
  let selected = p.sizes[0];
  document.querySelectorAll("#sizeRow button").forEach(b => {
    b.onclick = () => {
      document.querySelectorAll("#sizeRow button").forEach(x => x.classList.remove("active"));
      b.classList.add("active"); selected = b.dataset.s;
    };
  });
  const qty = document.getElementById("qty");
  document.getElementById("qDec").onclick = () => qty.value = Math.max(1, +qty.value - 1);
  document.getElementById("qInc").onclick = () => qty.value = +qty.value + 1;
  document.getElementById("addCart").onclick = () => Cart.add(p.id, +qty.value, selected);
}

function viewAbout(){
  view().innerHTML = `
    <section class="section container">
      <h2 class="section-title">Σχετικά με εμάς</h2>
      <p style="color:var(--muted);max-width:700px;line-height:1.8">
        Το Ask Ioannina Merch είναι το επίσημο e-shop της κοινότητας Ask Ioannina.
        Προσφέρουμε premium ποιοτικά προϊόντα σε προσιτές τιμές, με αυτόματη έκδοση
        αποδείξεων μέσω EpsilonNet και ασφαλείς πληρωμές.
      </p>
    </section>`;
}

/* ---------- AUTH VIEWS ---------- */
function viewLogin(){
  if(Auth.currentUser()){ Router.go("/account"); return; }
  view().innerHTML = `
    <div class="auth-wrap"><div class="auth-card">
      <h1>Σύνδεση</h1>
      <p class="sub">Καλώς ήρθες ξανά!</p>
      <form id="loginForm">
        <label>Email<input name="email" type="email" required></label>
        <label>Κωδικός<input name="password" type="password" required></label>
        <button class="btn btn-primary btn-block" type="submit">Σύνδεση</button>
      </form>
      <a href="#/forgot" class="link">Ξέχασα τον κωδικό μου</a>
      <a href="#/register" class="link">Δεν έχω λογαριασμό — Εγγραφή</a>
    </div></div>`;
  document.getElementById("loginForm").onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try{
      Auth.login({email:fd.get("email"), password:fd.get("password")});
      Notify.success("Επιτυχία", "Συνδεθήκατε!");
      refreshHeader(); Router.go("/");
    } catch(err){ Notify.error("Σφάλμα", err.message); }
  };
}

function viewRegister(){
  if(Auth.currentUser()){ Router.go("/account"); return; }
  view().innerHTML = `
    <div class="auth-wrap"><div class="auth-card">
      <h1>Εγγραφή</h1>
      <p class="sub">Δημιούργησε λογαριασμό για να παραγγείλεις πιο γρήγορα.</p>
      <form id="regForm">
        <label>Όνομα<input name="name" required></label>
        <label>Email<input name="email" type="email" required></label>
        <label>Κωδικός
          <input name="password" type="password" required id="pwd">
          <ul class="pwd-rules" id="pwdRules">
            <li id="r1">Τουλάχιστον 6 χαρακτήρες</li>
            <li id="r2">Τουλάχιστον 1 ΚΕΦΑΛΑΙΟ γράμμα</li>
            <li id="r3">Τουλάχιστον 3 γράμματα</li>
          </ul>
        </label>
        <button class="btn btn-primary btn-block" type="submit">Εγγραφή</button>
      </form>
      <a href="#/login" class="link">Έχω ήδη λογαριασμό — Σύνδεση</a>
    </div></div>`;
  const pwd = document.getElementById("pwd");
  pwd.oninput = () => {
    const v = pwd.value;
    document.getElementById("r1").classList.toggle("ok", v.length>=6);
    document.getElementById("r2").classList.toggle("ok", /[A-ZΑ-Ω]/.test(v));
    document.getElementById("r3").classList.toggle("ok", (v.match(/[A-Za-zΑ-Ωα-ω]/g)||[]).length>=3);
  };
  document.getElementById("regForm").onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try{
      Auth.register({name:fd.get("name"), email:fd.get("email"), password:fd.get("password")});
      Notify.success("Καλώς ήρθες!", "Ο λογαριασμός σου δημιουργήθηκε.");
      refreshHeader(); Router.go("/");
    } catch(err){ Notify.error("Σφάλμα", err.message); }
  };
}

function viewForgot(){
  view().innerHTML = `
    <div class="auth-wrap"><div class="auth-card">
      <h1>Ξέχασα τον κωδικό</h1>
      <p class="sub">Δώσε το email σου και θα σου στείλουμε προσωρινό κωδικό.</p>
      <form id="forgotForm">
        <label>Email<input name="email" type="email" required></label>
        <button class="btn btn-primary btn-block" type="submit">Αποστολή</button>
      </form>
      <a href="#/login" class="link">← Πίσω στη σύνδεση</a>
    </div></div>`;
  document.getElementById("forgotForm").onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try{
      const r = await Auth.forgotPassword(fd.get("email"));
      if(r.sent) Notify.success("Στάλθηκε", "Έλεγξε το email σου.");
      else Notify.warn("Demo mode", "Προσωρινός κωδικός: " + r.tempPassword);
    } catch(err){ Notify.error("Σφάλμα", err.message); }
  };
}

/* ---------- ACCOUNT / SETTINGS ---------- */
function viewAccount(){
  const u = Auth.currentUser();
  if(!u){ Router.go("/login"); return; }
  view().innerHTML = `
    <div class="account-page">
      <div class="account-card">
        <div class="account-head">
          <div class="big-avatar">${u.name.charAt(0).toUpperCase()}</div>
          <div>
            <h2>${u.name}</h2>
            <p style="color:var(--muted)">${u.email}</p>
          </div>
        </div>
        <div class="account-actions">
          <a href="#/settings" class="btn btn-primary">⚙️ Settings</a>
          <button class="btn btn-danger" id="signOut">Sign Out</button>
        </div>
      </div>
      <div class="account-card">
        <h3>Στοιχεία επικοινωνίας</h3>
        <p style="color:var(--muted);margin-top:8px">
          📞 ${u.phone || "—"}<br>
          🏠 ${u.address || "—"}${u.city ? ", "+u.city : ""}
        </p>
      </div>
    </div>`;
  document.getElementById("signOut").onclick = () => {
    Auth.logout(); refreshHeader();
    Notify.info("Αποσύνδεση", "Σε ξαναπεριμένουμε!");
    Router.go("/");
  };
}

function viewSettings(){
  const u = Auth.currentUser();
  if(!u){ Router.go("/login"); return; }
  view().innerHTML = `
    <div class="account-page">
      <a href="#/account" class="back-btn">← Πίσω</a>
      <div class="account-card">
        <h2>Settings</h2>
        <form id="settingsForm" style="margin-top:20px;display:flex;flex-direction:column;gap:14px">
          <label>Όνομα<input name="name" value="${u.name}" required></label>
          <label>Email<input name="email" value="${u.email}" type="email" required></label>
          <label>Τηλέφωνο<input name="phone" value="${u.phone||''}" placeholder="π.χ. 6912345678"></label>
          <label>Διεύθυνση<input name="address" value="${u.address||''}" placeholder="Οδός & αριθμός"></label>
          <label>Πόλη<input name="city" value="${u.city||''}" placeholder="π.χ. Ιωάννινα"></label>
          <button class="btn btn-primary" type="submit">Αποθήκευση</button>
        </form>
      </div>
      <div class="account-card">
        <h3>Αλλαγή κωδικού</h3>
        <form id="pwdForm" style="margin-top:14px;display:flex;flex-direction:column;gap:14px">
          <label>Τρέχων κωδικός<input name="old" type="password" required></label>
          <label>Νέος κωδικός<input name="new" type="password" required></label>
          <button class="btn btn-primary" type="submit">Αλλαγή</button>
        </form>
      </div>
    </div>`;
  document.getElementById("settingsForm").onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try{
      Auth.updateUser({
        name:fd.get("name"), email:fd.get("email"),
        phone:fd.get("phone"), address:fd.get("address"), city:fd.get("city")
      });
      Notify.success("Αποθηκεύτηκε", "Τα στοιχεία ενημερώθηκαν.");
      refreshHeader();
    } catch(err){ Notify.error("Σφάλμα", err.message); }
  };
  document.getElementById("pwdForm").onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try{
      Auth.changePassword(fd.get("old"), fd.get("new"));
      Notify.success("Επιτυχία", "Ο κωδικός άλλαξε.");
      e.target.reset();
    } catch(err){ Notify.error("Σφάλμα", err.message); }
  };
}

/* ---------- ROUTES ---------- */
Router.on("/", viewHome);
Router.on("/products", viewProducts);
Router.on("/product", viewProductDetail);
Router.on("/about", viewAbout);
Router.on("/login", viewLogin);
Router.on("/register", viewRegister);
Router.on("/forgot", viewForgot);
Router.on("/account", viewAccount);
Router.on("/settings", viewSettings);

/* ---------- CART events ---------- */
document.getElementById("cartBtn").onclick = () => Cart.open();
document.querySelector("[data-close-cart]").onclick = () => Cart.close();
document.getElementById("overlay").onclick = () => Cart.close();
document.getElementById("cartItems").addEventListener("click", e => {
  if(e.target.dataset.inc){ const i = Cart.load().find(x=>x.key===e.target.dataset.inc); Cart.setQty(i.key, i.qty+1); }
  if(e.target.dataset.dec){ const i = Cart.load().find(x=>x.key===e.target.dataset.dec); Cart.setQty(i.key, i.qty-1); }
  if(e.target.dataset.rm){ Cart.remove(e.target.dataset.rm); }
});

/* ---------- CHECKOUT ---------- */
const modal = document.getElementById("checkoutModal");
document.getElementById("checkoutBtn").onclick = () => {
  if(!Cart.count()){ Notify.warn("Άδειο", "Πρόσθεσε προϊόντα πρώτα."); return; }
  if(!Auth.currentUser()){ Notify.warn("Σύνδεση", "Συνδέσου για να παραγγείλεις."); Cart.close(); Router.go("/login"); return; }
  Cart.close();
  // Prefill
  const u = Auth.currentUser();
  modal.querySelector("[name=fullName]").value = u.name||"";
  modal.querySelector("[name=email]").value = u.email||"";
  modal.querySelector("[name=phone]").value = u.phone||"";
  modal.querySelector("[name=city]").value = u.city||"";
  modal.querySelector("[name=address]").value = u.address||"";
  modal.classList.add("open");
};
modal.querySelector("[data-close-modal]").onclick = () => modal.classList.remove("open");

// Toggle card fields
modal.addEventListener("change", e => {
  if(e.target.name === "payment"){
    document.getElementById("cardFields").style.display = e.target.value === "card" ? "grid" : "none";
  }
});

document.getElementById("checkoutForm").onsubmit = async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const items = Cart.load();
  const order = {
    customer: {
      fullName:fd.get("fullName"), email:fd.get("email"),
      phone:fd.get("phone"), city:fd.get("city"), address:fd.get("address")
    },
    items, total: Cart.total(),
    paymentMethod: fd.get("payment"),
    createdAt: new Date().toISOString()
  };

  Notify.info("Πληρωμή", "Επεξεργασία πληρωμής...");
  // Εδώ συνδέεις πραγματικό gateway (Stripe/PayPal/Viva). Demo: success.
  await new Promise(r => setTimeout(r, 800));

  // Έκδοση απόδειξης μέσω ταμειακής
  const receipt = await EpsilonNet.issueReceipt(order);
  if(receipt.ok){
    Notify.success("Παραγγελία ολοκληρώθηκε!", `Εκδόθηκε απόδειξη για ${items.length} προϊόντα.`);
  } else {
    Notify.warn("Παραγγελία ΟΚ", "Η απόδειξη θα εκδοθεί χειροκίνητα (έλεγξε τα EpsilonNet credentials).");
  }

  Cart.clear();
  modal.classList.remove("open");
  Router.go("/");
};

/* ---------- INIT ---------- */
refreshHeader();
Cart.update();
