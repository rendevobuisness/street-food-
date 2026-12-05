# ATELIER STREET — Online ordering

A responsive street-food ordering storefront with category filters, search, cart, order notes, pickup/delivery choice, WhatsApp fallback and a Google Sheets order backend.

## 1. Publish the storefront
1. Open **Settings → Pages** in this repository.
2. Choose **Deploy from a branch** → branch \`main\` → folder \`/(root)\`.
3. Save and wait for the Pages URL to appear.

## 2. Connect the free-first order backend
1. Create a Google Sheet for this restaurant.
2. Open **Extensions → Apps Script**.
3. Replace the editor contents with the complete \`Code.gs\` file from this repository.
4. Save, select \`setup\`, press Run and authorize the script. This creates the Orders and Menu sheets with sample menu data.
5. In Apps Script **Project Settings → Script properties**, change \`ADMIN_KEY\` to a long private key. Do not put this key in the public GitHub repository.
6. Select **Deploy → New deployment → Web app**. Execute as **Me** and allow access to **Anyone**. Deploy and copy the Web App URL.
7. In \`index.html\`, paste the URL into \`API_URL\`. Commit the change. The website can now send orders to your sheet.

## 3. Admin
Open the site URL with \`?admin=1\`. Enter the private key when prompted to view orders and update their status. Never share the key.

## 4. Customize before a real restaurant uses it
- Replace the sample names, descriptions and prices in the Menu sheet with the restaurant's actual menu.
- Update the website's visible brand name and contact information.
- Set the restaurant's WhatsApp number in \`WHATSAPP_NUMBER\` if using WhatsApp order handoff instead of the sheet backend.
- Confirm pickup/delivery rules and any delivery charges with the restaurant.

## Important limitations
- This project does not take online payments.
- Delivery fees, stock management, automatic customer SMS and push notifications are not included.
- Apps Script has quotas and is suitable for a small initial deployment, not unlimited high-volume service.
- The browser uses a cross-origin no-cors POST for order submission, so it cannot inspect the backend's response. Check the Orders sheet during initial testing.
- Sample menu and prices are placeholders, not verified offers from a real restaurant.
