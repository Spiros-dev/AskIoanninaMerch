/* =========================================================
   EPSILON-NET.JS — Αυτόματη Ταμειακή / Έκδοση Απόδειξης
   Στέλνει αναλυτικά τα προϊόντα ώστε να εκτυπωθεί απόδειξη.
   ========================================================= */
window.EpsilonNet = (function(){

  async function issueReceipt(order){
    const cfg = window.CONFIG.epsilonNet;
    if(!cfg.enabled) return {ok:true, skipped:true};

    // Payload με ΑΝΑΛΥΤΙΚΑ προϊόντα (όπως ζητήθηκε)
    const payload = {
      vatNumber: cfg.vatNumber,
      branchId: cfg.branchId,
      cashRegisterId: cfg.cashRegisterId,
      issueDate: new Date().toISOString(),
      paymentMethod: order.paymentMethod,
      customer: {
        fullName: order.customer.fullName,
        email: order.customer.email,
        phone: order.customer.phone,
        address: order.customer.address,
        city: order.customer.city
      },
      // αναλυτικές γραμμές
      items: order.items.map(i => ({
        code: i.id,
        description: i.name + (i.size ? " ("+i.size+")" : ""),
        quantity: i.qty,
        unitPrice: i.price,
        vatRate: 24,
        lineTotal: +(i.price * i.qty).toFixed(2)
      })),
      subtotal: +order.total.toFixed(2),
      total: +order.total.toFixed(2),
      currency: "EUR"
    };

    const url = cfg.proxyUrl || (cfg.apiUrl + "/receipts");
    const headers = {"Content-Type":"application/json"};
    if(!cfg.proxyUrl){
      headers["X-Api-Key"] = cfg.apiKey;
      headers["X-Api-Secret"] = cfg.apiSecret;
      headers["X-User-Id"] = cfg.userId;
    }

    try{
      const res = await fetch(url, {method:"POST", headers, body: JSON.stringify(payload)});
      if(!res.ok) throw new Error("HTTP "+res.status);
      const data = await res.json();
      return {ok:true, receipt:data};
    } catch(err){
      console.error("EpsilonNet error:", err);
      return {ok:false, error:err.message, payload};
    }
  }

  return {issueReceipt};
})();
