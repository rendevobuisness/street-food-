# Ordering website

Premium mobile-first ordering storefront with niche-specific sample menu, category filters, cart, quantity controls, customer details and a Google Sheets order backend.

## Connect the backend
1. Create a Google Sheet → Extensions → Apps Script.
2. Paste the contents of Code.gs and save.
3. Run setup() once and authorize it.
4. In Apps Script Project Settings → Script properties, replace ADMIN_KEY with a long private key. Never put this key in index.html or any public repository.
5. Deploy → New deployment → Web app; execute as Me; access Anyone.
6. Copy the Web App URL into API_URL in index.html.
7. Enable GitHub Pages: Settings → Pages → Deploy from branch → main → /(root).

Sample products and prices are placeholders. Replace them with the merchant's actual menu. Orders are not transmitted until API_URL is configured. No online payments, delivery-fee calculation, live push notifications or production-grade admin authentication are included. Google Apps Script quotas apply.