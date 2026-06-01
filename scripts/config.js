/* =========================================================
   CONFIG.JS — Όλα τα secrets/keys εδώ. Συμπλήρωσέ τα μετά.
   ========================================================= */
window.CONFIG = {
  // ----- EpsilonNet Αυτόματη Ταμειακή -----
  epsilonNet: {
    enabled: true,
    apiUrl: "https://eshop.epsilonnet.gr/api/v1",   // ή δικό σου endpoint
    apiKey: "EPSILON_API_KEY_HERE",
    apiSecret: "EPSILON_API_SECRET_HERE",
    userId: "EPSILON_USER_ID",
    vatNumber: "YOUR_VAT_NUMBER",        // ΑΦΜ
    branchId: "1",
    cashRegisterId: "CASH_REGISTER_ID",
    // Αν έχεις backend proxy (συνιστάται για ασφάλεια), βάλε το URL εδώ
    proxyUrl: ""  // π.χ. "https://your-server.com/api/epsilon-receipt"
  },

  // ----- Email για forgot password (EmailJS / Formspree / Backend) -----
  email: {
    provider: "emailjs",            // emailjs | formspree | custom
    emailjsServiceId: "YOUR_SERVICE_ID",
    emailjsTemplateId: "YOUR_TEMPLATE_ID",
    emailjsPublicKey: "YOUR_PUBLIC_KEY",
    fromName: "Ask Ioannina Merch"
  },

  // ----- Payment Gateways (για ενεργοποίηση πραγματικών πληρωμών) -----
  payments: {
    stripePublicKey: "pk_test_XXX",
    paypalClientId: "PAYPAL_CLIENT_ID",
    viva: { merchantId: "", apiKey: "" }
  }
};
