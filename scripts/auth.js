/* =========================================================
   AUTH.JS — Login / Register / Settings / Forgot Password
   Αποθήκευση χρηστών σε localStorage (demo).
   Για production: σύνδεσε με backend (Supabase / Firebase / custom).
   ========================================================= */
window.Auth = (function(){
  const USERS_KEY = "aim_users";
  const SESSION_KEY = "aim_session";

  function loadUsers(){ return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
  function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

  function getSession(){ return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
  function setSession(s){ localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); }

  // Hash απλό (demo). Production: bcrypt στο backend.
  function hash(s){ let h=0; for(let i=0;i<s.length;i++){h=(h<<5)-h+s.charCodeAt(i);h|=0;} return String(h); }

  // Password rule: τουλάχιστον 1 κεφαλαίο γράμμα και τουλάχιστον 3 γράμματα συνολικά
  function validatePassword(pw){
    const errors = [];
    if(pw.length < 6) errors.push("Τουλάχιστον 6 χαρακτήρες");
    if(!/[A-ZΑ-Ω]/.test(pw)) errors.push("Τουλάχιστον 1 κεφαλαίο γράμμα");
    const letters = (pw.match(/[A-Za-zΑ-Ωα-ω]/g) || []).length;
    if(letters < 3) errors.push("Τουλάχιστον 3 γράμματα");
    return errors;
  }

  function register({name, email, password}){
    const users = loadUsers();
    if(users.find(u => u.email === email)) throw new Error("Υπάρχει ήδη λογαριασμός με αυτό το email");
    const errs = validatePassword(password);
    if(errs.length) throw new Error("Κωδικός: " + errs.join(", "));
    const user = {
      id: Date.now().toString(),
      name, email, passwordHash: hash(password),
      phone: "", address: "", city: "",
      createdAt: new Date().toISOString()
    };
    users.push(user); saveUsers(users);
    setSession({id:user.id, name:user.name, email:user.email});
    return user;
  }

  function login({email, password}){
    const users = loadUsers();
    const user = users.find(u => u.email === email);
    if(!user || user.passwordHash !== hash(password))
      throw new Error("Λάθος email ή κωδικός");
    setSession({id:user.id, name:user.name, email:user.email});
    return user;
  }

  function logout(){ clearSession(); }

  function currentUser(){
    const s = getSession(); if(!s) return null;
    return loadUsers().find(u => u.id === s.id) || null;
  }

  function updateUser(updates){
    const s = getSession(); if(!s) throw new Error("Δεν είστε συνδεδεμένος");
    const users = loadUsers();
    const i = users.findIndex(u => u.id === s.id);
    if(i < 0) throw new Error("Δεν βρέθηκε χρήστης");
    users[i] = {...users[i], ...updates};
    saveUsers(users);
    setSession({id:users[i].id, name:users[i].name, email:users[i].email});
    return users[i];
  }

  function changePassword(oldPw, newPw){
    const u = currentUser(); if(!u) throw new Error("Συνδεθείτε πρώτα");
    if(u.passwordHash !== hash(oldPw)) throw new Error("Λάθος τρέχων κωδικός");
    const errs = validatePassword(newPw);
    if(errs.length) throw new Error("Νέος κωδικός: " + errs.join(", "));
    updateUser({passwordHash: hash(newPw)});
  }

  // Forgot password: στέλνει email με προσωρινό κωδικό μέσω EmailJS (αν έχει ρυθμιστεί)
  async function forgotPassword(email){
    const users = loadUsers();
    const user = users.find(u => u.email === email);
    if(!user) throw new Error("Δεν υπάρχει χρήστης με αυτό το email");
    const tempPw = "Reset" + Math.random().toString(36).slice(2,8) + "A";
    user.passwordHash = hash(tempPw);
    saveUsers(users);

    const cfg = window.CONFIG.email;
    if(cfg.provider === "emailjs" && window.emailjs){
      try{
        await window.emailjs.send(cfg.emailjsServiceId, cfg.emailjsTemplateId, {
          to_email: email, to_name: user.name, temp_password: tempPw,
          from_name: cfg.fromName
        }, cfg.emailjsPublicKey);
        return {sent:true};
      } catch(e){
        console.error("EmailJS error", e);
        return {sent:false, tempPassword: tempPw}; // fallback: εμφάνισέ το
      }
    }
    // Demo fallback
    return {sent:false, tempPassword: tempPw};
  }

  return {
    register, login, logout, currentUser, updateUser,
    changePassword, forgotPassword, validatePassword,
    getSession
  };
})();
