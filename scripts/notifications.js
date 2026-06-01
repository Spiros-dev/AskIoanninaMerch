/* Custom Notification System */
window.Notify = (function(){
  const container = () => document.getElementById("notifications");
  function show(title, message, type="info", timeout=4000){
    const el = document.createElement("div");
    el.className = "notif " + type;
    el.innerHTML = `<div><strong>${title}</strong><p>${message||""}</p></div><button class="x">✕</button>`;
    el.querySelector(".x").onclick = () => el.remove();
    container().appendChild(el);
    if(timeout) setTimeout(()=>el.remove(), timeout);
  }
  return {
    info: (t,m)=>show(t,m,"info"),
    success: (t,m)=>show(t,m,"success"),
    error: (t,m)=>show(t,m,"error"),
    warn: (t,m)=>show(t,m,"warn")
  };
})();
