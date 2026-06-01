/* Cart με localStorage */
window.Cart = (function(){
  const KEY = "aim_cart";
  function load(){ return JSON.parse(localStorage.getItem(KEY) || "[]"); }
  function save(c){ localStorage.setItem(KEY, JSON.stringify(c)); update(); }

  function add(productId, qty=1, size=null){
    const p = window.PRODUCTS.find(x => x.id === productId);
    if(!p) return;
    const c = load();
    const key = productId + "|" + (size||"");
    const exist = c.find(i => i.key === key);
    if(exist) exist.qty += qty;
    else c.push({key, id:p.id, name:p.name, price:p.price, image:p.image, size, qty});
    save(c);
    Notify.success("Προστέθηκε", `${p.name} ${size?'('+size+')':''}`);
  }
  function remove(key){ save(load().filter(i => i.key !== key)); }
  function setQty(key, qty){
    const c = load();
    const it = c.find(i => i.key === key);
    if(it){ it.qty = Math.max(1, qty); save(c); }
  }
  function clear(){ save([]); }
  function total(){ return load().reduce((s,i) => s + i.price*i.qty, 0); }
  function count(){ return load().reduce((s,i) => s + i.qty, 0); }

  function render(){
    const items = load();
    const box = document.getElementById("cartItems");
    if(!items.length){
      box.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px 0">Το καλάθι είναι άδειο</p>';
    } else {
      box.innerHTML = items.map(i => `
        <div class="cart-item">
          <img src="${i.image}" alt="">
          <div class="info">
            <h4>${i.name}</h4>
            <div style="color:var(--muted);font-size:12px">${i.size?'Μέγεθος: '+i.size:''}</div>
            <div style="color:var(--primary);font-weight:700;margin-top:4px">${(i.price*i.qty).toFixed(2)} €</div>
            <div class="ctrl">
              <button data-dec="${i.key}">−</button>
              <span>${i.qty}</span>
              <button data-inc="${i.key}">+</button>
              <span class="remove" data-rm="${i.key}">Αφαίρεση</span>
            </div>
          </div>
        </div>`).join("");
    }
    document.getElementById("cartTotal").textContent = total().toFixed(2) + " €";
    document.getElementById("checkoutTotal").textContent = total().toFixed(2) + " €";
  }

  function update(){
    document.getElementById("cartCount").textContent = count();
    render();
  }

  function open(){
    document.getElementById("cartDrawer").classList.add("open");
    document.getElementById("overlay").classList.add("show");
    render();
  }
  function close(){
    document.getElementById("cartDrawer").classList.remove("open");
    document.getElementById("overlay").classList.remove("show");
  }

  return {add, remove, setQty, clear, total, count, load, render, open, close, update};
})();
