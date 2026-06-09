# Retail Billing & Inventory Management System

React 18 retail POS and inventory application for a clothing shop, backed by JSON Server mock APIs.

## Tech Stack

- React 18 with Vite
- Material UI v5 and MUI DataGrid
- React Router v6
- Redux Toolkit
- React Hook Form
- Axios
- Recharts
- JSON Server
- `@zxing/browser` barcode scanner support

## Run Locally

```bash
npm install
npm run start
```

The React app runs on `http://localhost:3000` and JSON Server runs on `http://localhost:4000`.

## Deploy To Vercel

This project includes `vercel.json` and Vercel serverless API routes under `api/`, so it can be deployed directly to Vercel.

1. Push the project to GitHub.
2. Import the repository in Vercel.
3. Use the detected Vite settings:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy.

The deployed app uses `/api` on the same Vercel domain. The included API starts from `db.json` and keeps changes in the active serverless instance memory, which is suitable for demos. For real production billing data, connect `VITE_API_BASE_URL` to a persistent backend or database-backed API.

## Barcode Testing

Use the USB/manual barcode field or camera scanner on the POS Billing screen. Sample barcodes:

- `890100100001`
- `890100100002`
- `890100100003`
- `890100100004`
- `890100100005`

## Implemented Modules

- Dashboard analytics
- Product CRUD with search, filters, CSV export, barcode fields, and variant data
- Inventory stock movements
- POS billing cart with barcode scan, manual product search, discounts, GST, payments, invoice save, stock reduction, and print
- Invoice history
- Customer CRUD
- Reports
