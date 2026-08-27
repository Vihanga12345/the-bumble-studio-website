// ─────────────────────────────────────────────────────────────────────────
// LOCAL DEVELOPMENT PAYMENT SERVER — PayPal sandbox
//
// This server exists ONLY for local testing. It mirrors the Supabase Edge
// Functions in TBS_admin/supabase/functions (paypal-create-order /
// paypal-capture-order) so the same flow works without Docker.
//
//   • The PayPal client SECRET lives here (server-side) and never reaches the
//     browser.
//   • The charged amount is recomputed from authoritative DB prices, so a
//     tampered cart price cannot change what the customer is billed.
//   • The order is only created in the app AFTER PayPal confirms COMPLETED.
//
// Run with:  npm run paypal:server   (from the TBS_public folder)
// ─────────────────────────────────────────────────────────────────────────
import http from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Minimal .env.local loader (no dependency) ──────────────────────────────
function loadEnv() {
  try {
    const raw = readFileSync(join(__dirname, ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch {
    console.error("[paypal] Could not read server/.env.local — secrets missing.");
  }
}
loadEnv();

const {
  PAYPAL_CLIENT_ID,
  PAYPAL_CLIENT_SECRET,
  PAYPAL_API = "https://api-m.sandbox.paypal.com",
  PAYPAL_CURRENCY = "USD",
  LKR_PER_USD = "300",
  SHIPPING_FEE_LKR = "500",
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  PORT = "8787",
} = process.env;

const RATE = Number(LKR_PER_USD) || 300;
const SHIPPING = Number(SHIPPING_FEE_LKR) || 500;

if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
  console.error("[paypal] Missing PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET in server/.env.local");
}

// ── Helpers ────────────────────────────────────────────────────────────────
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization",
};

function send(res, status, body) {
  res.writeHead(status, { ...CORS, "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 1_000_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

async function getAccessToken() {
  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString("base64");
  const r = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const json = await r.json();
  if (!r.ok) throw new Error(`PayPal auth failed: ${json.error_description || r.status}`);
  return json.access_token;
}

// Recompute the order total from authoritative DB prices (anti-tampering).
async function computeAuthoritativeTotal(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Cart is empty");
  }
  const ids = [...new Set(items.map((i) => i.productId).filter(Boolean))];
  if (ids.length === 0) throw new Error("No valid product ids");

  const url =
    `${SUPABASE_URL}/rest/v1/inventory_items` +
    `?id=in.(${ids.join(",")})&select=id,name,is_active,selling_price,sale_price`;
  const r = await fetch(url, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  });
  if (!r.ok) throw new Error(`Could not load product prices (${r.status})`);
  const rows = await r.json();
  const map = new Map(rows.map((p) => [p.id, p]));

  let lkrSubtotal = 0;
  for (const item of items) {
    const product = map.get(item.productId);
    if (!product || !product.is_active) {
      throw new Error(`Product not available: ${item.productId}`);
    }
    const qty = Number(item.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      throw new Error(`Invalid quantity for ${product.name}`);
    }
    const unit = Number(product.sale_price ?? product.selling_price ?? 0);
    lkrSubtotal += unit * qty;
  }

  const lkrTotal = lkrSubtotal + (lkrSubtotal > 0 ? SHIPPING : 0);
  const usdTotal = Math.max(0.01, Math.round((lkrTotal / RATE) * 100) / 100);
  return { lkrSubtotal, lkrShipping: SHIPPING, lkrTotal, usdTotal };
}

// ── Routes ───────────────────────────────────────────────────────────────
async function createOrder(req, res) {
  const body = await readJson(req);
  const totals = await computeAuthoritativeTotal(body.items);

  const accessToken = await getAccessToken();
  const r = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      // Idempotency: avoid duplicate orders on retry.
      "PayPal-Request-Id": `tbs-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: PAYPAL_CURRENCY, value: totals.usdTotal.toFixed(2) },
          description: "The Bumble Studio — handcrafted leather order",
        },
      ],
      // We collect the delivery address ourselves, so PayPal must not require
      // or validate a shipping address (a common cause of "Something went
      // wrong" right before capture).
      application_context: {
        brand_name: "The Bumble Studio",
        shipping_preference: "NO_SHIPPING",
        user_action: "PAY_NOW",
      },
    }),
  });
  const json = await r.json();
  if (!r.ok) {
    console.error("[paypal] create order error:", JSON.stringify(json));
    return send(res, 502, { error: json?.message || "Failed to create PayPal order" });
  }
  console.log(`[paypal] order created ${json.id} — ${PAYPAL_CURRENCY} ${totals.usdTotal.toFixed(2)} (Rs ${totals.lkrTotal})`);
  return send(res, 200, {
    id: json.id,
    currency: PAYPAL_CURRENCY,
    usdTotal: totals.usdTotal,
    lkrTotal: totals.lkrTotal,
    rate: RATE,
  });
}

async function captureOrder(req, res, orderId) {
  if (!orderId) return send(res, 400, { error: "Missing order id" });
  const accessToken = await getAccessToken();
  const r = await fetch(`${PAYPAL_API}/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });
  const json = await r.json();
  if (!r.ok) {
    console.error("[paypal] capture error:", JSON.stringify(json));
    return send(res, 502, { error: json?.message || "Failed to capture payment" });
  }
  const capture = json?.purchase_units?.[0]?.payments?.captures?.[0];
  const capStatus = capture?.status;
  // The order must be COMPLETED and a capture must exist. A capture can be:
  //   COMPLETED → funds captured and settled.
  //   PENDING   → funds captured but held by PayPal for review (still a paid
  //               order from our side; a webhook later confirms/denies it).
  // Both are treated as a successful payment so the order is recorded.
  if (json.status !== "COMPLETED" || !capture || (capStatus !== "COMPLETED" && capStatus !== "PENDING")) {
    console.error("[paypal] capture not completed:", JSON.stringify(json));
    return send(res, 402, { error: "Payment not completed", status: capStatus || json.status });
  }
  console.log(`[paypal] captured ${capture.id} — ${capStatus}${capture?.status_details?.reason ? ` (${capture.status_details.reason})` : ""}`);
  return send(res, 200, {
    status: capStatus,
    paid: true,
    pendingReview: capStatus === "PENDING",
    reason: capture?.status_details?.reason || null,
    orderId: json.id,
    captureId: capture.id,
    amount: capture.amount,
    payerEmail: json?.payer?.email_address || null,
  });
}

// ── Server ──────────────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS);
    return res.end();
  }

  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    console.log(`[paypal] ${req.method} ${url.pathname}`);

    if (req.method === "GET" && url.pathname === "/paypal/health") {
      return send(res, 200, { ok: true, env: PAYPAL_API.includes("sandbox") ? "sandbox" : "live" });
    }
    if (req.method === "POST" && url.pathname === "/paypal/create-order") {
      return await createOrder(req, res);
    }
    const captureMatch = url.pathname.match(/^\/paypal\/capture-order\/([^/]+)$/);
    if (req.method === "POST" && captureMatch) {
      return await captureOrder(req, res, decodeURIComponent(captureMatch[1]));
    }

    return send(res, 404, { error: "Not found" });
  } catch (err) {
    console.error("[paypal] error:", err.message);
    return send(res, 500, { error: err.message || "Server error" });
  }
});

server.listen(Number(PORT), () => {
  console.log(`[paypal] local payment server running on http://localhost:${PORT}`);
  console.log(`[paypal] mode: ${PAYPAL_API.includes("sandbox") ? "SANDBOX (fake money)" : "LIVE"}`);
  console.log(`[paypal] conversion: ${RATE} LKR = 1 ${PAYPAL_CURRENCY}`);
});
