/* Απλός hash-router */
window.Router = (function(){
  const routes = {};
  function on(path, handler){ routes[path] = handler; }

  function parse(){
    const hash = location.hash.slice(1) || "/";
    const [path, ...rest] = hash.split("/").filter(Boolean);
    const route = "/" + (path || "");
    return {route, params: rest};
  }

  function go(path){ location.hash = "#" + path; }

  function render(){
    const {route, params} = parse();
    // active nav
    document.querySelectorAll("[data-nav]").forEach(a => {
      a.classList.toggle("active", a.getAttribute("href") === "#"+route);
    });
    const handler = routes[route] || routes["/404"] || routes["/"];
    handler && handler(params);
    window.scrollTo({top:0, behavior:"smooth"});
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("load", render);

  return {on, go};
})();
