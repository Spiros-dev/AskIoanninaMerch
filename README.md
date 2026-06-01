# Ask Ioannina Merch

Στατικό e-shop (HTML/CSS/JS, χωρίς build). Άνοιξε το `index.html` ή ανέβασέ το σε οποιοδήποτε static host (Netlify, Vercel, GitHub Pages, cPanel).

## Δομή

```
ask-ioannina-merch/
├── index.html
├── css/styles.css
├── Images/              # όλες οι εικόνες των προϊόντων
└── scripts/
    ├── config.js         # ⚠️ ΕΔΩ βάζεις τα secrets (EpsilonNet, EmailJS, payments)
    ├── products.js       # ✏️ Άλλαξε εδώ name / price / description / sizes
    ├── notifications.js  # custom notifications
    ├── auth.js           # login / register / settings / forgot password
    ├── cart.js           # καλάθι (localStorage)
    ├── epsilon-net.js    # αυτόματη ταμειακή — αναλυτική απόδειξη
    ├── router.js         # hash router
    └── app.js            # views & event wiring
```

## Πώς αλλάζεις προϊόντα

Άνοιξε **`scripts/products.js`** και τροποποίησε `name`, `price`, `description`, `sizes`, `image`. Πρόσθεσε όσα θέλεις στον πίνακα.

## Πώς συνδέεις την Ταμειακή EpsilonNet

Άνοιξε **`scripts/config.js`** και συμπλήρωσε:

```js
epsilonNet: {
  apiKey: "...",
  apiSecret: "...",
  userId: "...",
  vatNumber: "...",
  branchId: "1",
  cashRegisterId: "..."
}
```

⚠️ **Ασφάλεια:** Για production μην αφήνεις τα secrets στον client. Φτιάξε μικρό backend proxy (Node/PHP) και βάλε το URL στο `proxyUrl`. Το browser θα στέλνει εκεί την παραγγελία και ο server θα μιλάει με την EpsilonNet.

Όταν γίνει checkout, το `epsilon-net.js` στέλνει την παραγγελία **αναλυτικά** (κάθε προϊόν με ποσότητα, τιμή, μέγεθος, ΦΠΑ) ώστε η ταμειακή να εκτυπώσει σωστή απόδειξη.

## Login / Register rules

- Υποχρεωτικά: **1 κεφαλαίο γράμμα** + **τουλάχιστον 3 γράμματα** + 6 χαρακτήρες min.
- Demo: οι χρήστες αποθηκεύονται στο `localStorage`. Για production σύνδεσε Supabase/Firebase.

## Forgot Password (email)

Δουλεύει με **EmailJS** (δωρεάν, χωρίς backend). Φτιάξε λογαριασμό στο emailjs.com και βάλε τα keys στο `config.js → email`. Εναλλακτικά αν δεν είναι ρυθμισμένο, εμφανίζεται demo κωδικός στην οθόνη.

Πρόσθεσε αυτό στο `<head>` του `index.html` αν θες πραγματική αποστολή email:
```html
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
<script>emailjs.init({publicKey: "YOUR_PUBLIC_KEY"});</script>
```

## Τρόποι πληρωμής

Όλοι ενεργοί στο UI: Κάρτα, PayPal, Google Pay, Apple Pay, Τραπεζική κατάθεση, Αντικαταβολή, IRIS.
Για **πραγματική** χρέωση χρειάζεται gateway integration (Stripe/Viva/PayPal). Τα keys πάνε στο `config.js → payments`.

## Routes (hash-based)

- `#/` αρχική
- `#/products` λίστα
- `#/product/<id>` σελίδα προϊόντος (με back button)
- `#/login`, `#/register`, `#/forgot`
- `#/account` (σύνοψη + sign out)
- `#/settings` (όνομα, τηλέφωνο, διεύθυνση, αλλαγή κωδικού)
