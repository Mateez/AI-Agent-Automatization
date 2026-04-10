# Stroller Shop — Order Processing Backend

A production-ready order backend for a stroller e-commerce website built with **Next.js App Router**, **TypeScript**, **Supabase**, and **Resend**.

## Features

- `POST /api/orders` — validates, saves, and emails
- Zod schema validation
- Supabase database persistence (orders + order items)
- Customer confirmation email (HTML)
- Admin notification email (HTML)
- Structured logging
- Readable order number format (`STR-YYYYMMDD-XXXX`)
- RLS enabled on Supabase tables

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Open the **SQL Editor** and run the contents of `supabase-schema.sql`
3. Copy your **Project URL** and **Service Role Key** from Settings → API

### 3. Set up Resend

1. Sign up at [resend.com](https://resend.com)
2. Add and verify your sending domain (or use the sandbox `onboarding@resend.dev` for testing)
3. Create an API key

### 4. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in all values in `.env.local`:

| Variable                   | Description                          |
| -------------------------- | ------------------------------------ |
| `SUPABASE_URL`             | Your Supabase project URL            |
| `SUPABASE_SERVICE_ROLE_KEY`| Service role key (never expose!)     |
| `RESEND_API_KEY`           | Resend API key                       |
| `EMAIL_FROM`               | Verified sender address              |
| `ADMIN_EMAIL`              | Store owner email for notifications  |

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Click **Demo Order Form** to test.

---

## API Reference

### `POST /api/orders`

#### Request body

```json
{
  "customer": {
    "firstName": "Jan",
    "lastName": "Novák",
    "email": "jan.novak@example.com",
    "phone": "+420 123 456 789",
    "shippingAddress": {
      "street": "Hlavní 42",
      "city": "Praha",
      "zip": "110 00",
      "country": "Česká republika"
    }
  },
  "items": [
    {
      "productId": "stroller-001",
      "name": "Cybex Priam 4 – Soho Grey",
      "quantity": 1,
      "unitPrice": 27990,
      "lineTotal": 27990
    },
    {
      "productId": "acc-rain-cover",
      "name": "Pláštěnka na kočárek",
      "quantity": 1,
      "unitPrice": 890,
      "lineTotal": 890
    }
  ],
  "subtotal": 28880,
  "shipping": 0,
  "total": 28880,
  "note": "Prosím doručit v dopoledních hodinách."
}
```

#### Success response (201)

```json
{
  "success": true,
  "order": {
    "id": "a1b2c3d4-...",
    "orderNumber": "STR-20260410-A3F7",
    "status": "new",
    "createdAt": "2026-04-10T15:59:00.000Z"
  },
  "message": "Order created successfully"
}
```

#### Validation error (400)

```json
{
  "success": false,
  "error": "Validation failed",
  "details": { "fieldErrors": {}, "formErrors": [] }
}
```

#### Server error (500)

```json
{
  "success": false,
  "error": "Internal server error"
}
```

---

## Testing locally with cURL

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "firstName": "Jan",
      "lastName": "Novák",
      "email": "jan.novak@example.com",
      "phone": "+420123456789",
      "shippingAddress": {
        "street": "Hlavní 42",
        "city": "Praha",
        "zip": "11000",
        "country": "Česká republika"
      }
    },
    "items": [{
      "productId": "stroller-001",
      "name": "Cybex Priam 4",
      "quantity": 1,
      "unitPrice": 27990,
      "lineTotal": 27990
    }],
    "subtotal": 27990,
    "shipping": 0,
    "total": 27990
  }'
```

---

## Project Structure

```
src/
├── app/
│   ├── api/orders/route.ts          # API endpoint
│   ├── order/page.tsx               # Demo order form
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── lib/
│   ├── email/
│   │   ├── resend.ts                # Resend client
│   │   └── templates/
│   │       ├── customer-confirmation.ts
│   │       └── admin-notification.ts
│   ├── supabase/
│   │   └── server.ts                # Supabase admin client
│   ├── utils/
│   │   ├── logger.ts                # Structured logger
│   │   ├── order-number.ts          # Order number generator
│   │   └── submit-order.ts          # Frontend fetch helper
│   └── validation/
│       └── order-schema.ts          # Zod schemas
└── types/
    └── order.ts                     # TypeScript types
```

---

## License

Private — all rights reserved.
