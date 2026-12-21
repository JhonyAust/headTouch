# HeadTouch Partner API (v1)

Lets a partner site (Sperolife) show HeadTouch caps and place orders on HeadTouch.
Orders appear in the HeadTouch admin like any other order, marked with the partner's name, and the
stock goes down at once. Prices and stock always come from HeadTouch.

- **Base address:** `https://api.headtouchbd.com/api/partner/v1`
- **Key:** send `X-Api-Key: <key>` with every request (or `Authorization: Bearer <key>`).
- **Server to server only.** The key must stay on the partner's server (an environment variable such
  as `HEADTOUCH_API_KEY`). Never put it in a web page or app, where anyone could read it. The
  partner's website calls its own server, and that server calls this API.
- **Answers** are JSON: `{ "success": true, "data": … }`, or `{ "success": false, "message": "…" }`
  with an HTTP error status.
- **Limit:** 240 requests a minute per partner. Cache the product list for a minute or two on your
  side instead of calling for every visitor.

## Products

### `GET /products`

Optional: `?category=new|best|limited`, `?inStock=true`.

```json
{
  "success": true,
  "count": 36,
  "data": [
    {
      "id": "6aca8d1351a556d5b61e15ee",
      "title": "Loop",
      "category": "new",
      "currency": "BDT",
      "price": 455,
      "regularPrice": 650,
      "onSale": true,
      "stock": 12,
      "inStock": true,
      "images": [
        { "full": "https://media.headtouchbd.com/uploads/…-full.webp",
          "medium": "https://media.headtouchbd.com/uploads/…-medium.webp",
          "thumb": "https://media.headtouchbd.com/uploads/…-thumb.webp" }
      ],
      "url": "https://headtouchbd.com/product/new/loop-6aca8d1351a556d5b61e15ee",
      "updatedAt": "2026-12-19T15:02:11.000Z"
    }
  ]
}
```

`price` is what the customer pays per cap. `images` can be empty while a product has no photo yet.
Image sizes: `full` up to 1600 px, `medium` 800 px, `thumb` 400 px.

### `GET /products/:id`

Same fields plus `description` (may contain simple HTML from the HeadTouch admin).

## Orders

### `POST /orders`

```json
{
  "externalId": "SP-10045",
  "items": [{ "productId": "6aca8d1351a556d5b61e15ee", "quantity": 2 }],
  "customer": {
    "name": "Rahim Uddin",
    "phone": "01712345678",
    "address": "House 12, Road 5, Dhanmondi",
    "city": "Dhaka",
    "postCode": "1205",
    "notes": "Call before delivery"
  },
  "shippingArea": "inside",
  "expectedTotal": 990
}
```

| Field | |
|---|---|
| `externalId` | Required. Your own order number. Sending the same one again returns the first order (status 200, `"duplicate": true`) instead of creating a copy, so retries after a timeout are safe. |
| `items` | Required. HeadTouch product ids and quantities. |
| `customer` | Required: name, BD mobile number, address, city, post code. `notes` is optional. |
| `shippingArea` | `"inside"` Dhaka (৳80) or `"outside"` (৳120). Default `"inside"`. |
| `expectedTotal` | Optional, recommended. The total you showed the customer. If HeadTouch's total differs by more than ৳1 (a price changed), the order is refused with `409` and `"code": "PRICE_CHANGED"`, and nothing is charged or reserved. |

Payment is cash on delivery; HeadTouch delivers the order.

**Answer `201`:**

```json
{
  "success": true,
  "data": {
    "id": "6b2a…",
    "externalId": "SP-10045",
    "status": "pending",
    "statusLabel": "Pending",
    "paymentMethod": "cash_on_delivery",
    "paymentStatus": "pending",
    "items": [{ "productId": "6aca8d…", "title": "Loop", "unitPrice": 455, "quantity": 2 }],
    "subtotal": 910,
    "deliveryCharge": 80,
    "shippingArea": "inside",
    "total": 990,
    "currency": "BDT",
    "customer": { "name": "Rahim Uddin", "phone": "01712345678", "address": "…", "city": "Dhaka", "postCode": "1205" },
    "createdAt": "2026-12-21T10:15:00.000Z",
    "updatedAt": "2026-12-21T10:15:00.000Z"
  }
}
```

**Errors:**

| Status | When |
|---|---|
| `400` | Missing or wrong field, unknown product, invalid phone number, or not enough stock (`"Not enough stock for Loop"`). Nothing is reserved. |
| `401` | Missing or wrong key. |
| `409` | `PRICE_CHANGED`: reload the products and show the customer the new total. |
| `429` | Too many requests. |
| `503` | `STORE_CLOSED`: HeadTouch is in maintenance mode. Products can still be read. |

### `POST /orders/:id/cancel`

Cancels an order the customer no longer wants, while it is still `pending` (not yet confirmed by
HeadTouch). Its caps go straight back into HeadTouch stock. Cancelling twice is harmless. Once
HeadTouch has confirmed the order, this answers `400`; ask HeadTouch to cancel it instead.

### `GET /orders/:id` and `GET /orders?externalId=SP-10045`

The order in the same shape as above, with its current `status`:
`pending` → `confirmed` → `inProcess` → `inShipping` → `delivered` (or `rejected`, shown as
"Cancelled"). A partner can only read its own orders. Check every few minutes (or when the customer
opens their order page) to show the latest status.

## Stock

Stock is kept only in HeadTouch. The partner never stores its own count:

- `GET /products` always returns the current stock. Show "Only N left" or "Sold out" from it, and
  re-read before checkout.
- Placing an order takes the stock at once, for every item or for none.
- When HeadTouch rejects an order (or the partner cancels a pending one), its caps return to stock.
  Reopening a rejected order takes them again, if enough are left.
- Stock changes made in the HeadTouch admin apply to the partner immediately.

## Example (Node.js, on the partner's server)

```js
const HEADTOUCH = "https://api.headtouchbd.com/api/partner/v1";
const headers = { "X-Api-Key": process.env.HEADTOUCH_API_KEY, "Content-Type": "application/json" };

export async function headtouchProducts() {
  const res = await fetch(`${HEADTOUCH}/products?inStock=true`, { headers });
  if (!res.ok) throw new Error(`HeadTouch products: ${res.status}`);
  return (await res.json()).data;
}

export async function placeHeadtouchOrder(order) {
  const res = await fetch(`${HEADTOUCH}/orders`, { method: "POST", headers, body: JSON.stringify(order) });
  const body = await res.json();
  if (!res.ok) throw Object.assign(new Error(body.message), { status: res.status, code: body.code });
  return body.data; // keep body.data.id with your order to check its status later
}
```

## Keys

Keys are set on the HeadTouch server as `PARTNER_KEYS=sperolife=<secret>` (several partners:
`sperolife=<secret>,other=<secret>`, each secret at least 32 characters). To replace a key, change
the value in Render and in the partner's server; the old key stops working when Render restarts.
