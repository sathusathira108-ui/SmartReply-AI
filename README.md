# SmartReply AI — Real-Time AI-Powered WhatsApp Customer Support Platform

**SmartReply AI** is an enterprise-ready, production-style real-time AI customer support platform designed for WhatsApp integration. It automatically receives WhatsApp customer messages in real time, processes them through a controlled AI & RAG pipeline, retrieves verified business and order data, generates concise responses with strict anti-hallucination guardrails, dispatches replies back through Meta's WhatsApp Business Cloud API, and streams real-time events to a modern SaaS admin dashboard.

---

## 🌟 Key Features

1. **Official Meta WhatsApp Cloud API Integration**:
   - Webhook verification (`GET /api/webhooks/whatsapp`)
   - Real-time incoming message processing (`POST /api/webhooks/whatsapp`)
   - In-memory event deduplication to prevent duplicate webhook dispatches
   - Message status updates (`SENT`, `DELIVERED`, `READ`, `FAILED`)
2. **Anti-Hallucination AI Response Engine**:
   - Multi-stage pipeline: Language Detection -> Intent Detection -> Knowledge Retrieval -> Order Lookup -> Context Building -> OpenAI Response -> Validation
   - Never fabricates prices, order statuses, delivery dates, or policies.
   - If order numbers (e.g. `ORD1025`) are missing or invalid, explicitly alerts customer rather than inventing data.
   - Multilingual support for **English**, **Sinhala (සිංහල)**, and **Tamil (தமிழ்)**.
3. **Human Agent Escalation & Real-Time Takeover**:
   - Triggers escalation upon customer request or sensitive complaints.
   - Pauses AI auto-reply dynamically when switched to `HUMAN` mode.
   - Allows agents to type and send messages directly to customer's WhatsApp account from the dashboard.
4. **Development Message Simulator**:
   - Built-in GUI simulator (`/simulator` tab & `POST /api/dev/simulate-message`) to test end-to-end processing without requiring active paid WhatsApp tokens.
5. **Modern SaaS Admin Dashboard**:
   - Live Socket.IO chat inbox with 3-pane WhatsApp workspace.
   - Customers Directory, Knowledge Base RAG manager, FAQs editor, Orders logistics tracker, Escalation queue, and Analytics dashboard.
6. **Automated Testing Suite**:
   - Supertest & Jest unit/integration test coverage for webhooks, authentication, intent detection, and message pipelines.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS, Socket.IO Client, Lucide React.
- **Backend**: Node.js, Express.js, TypeScript, Socket.IO, Prisma ORM, Zod, Helmet, CORS, Rate Limiters, Supertest, Jest.
- **Database**: Neon PostgreSQL via Prisma ORM; the committed SQLite file is retained as a legacy data backup.
- **AI**: OpenAI GPT-4o-mini API + Controlled RAG Engine.
- **Messaging**: Meta WhatsApp Business Cloud API.

---

## 📁 Repository Structure

```
SmartReply AI/
├── backend/
│   ├── prisma/
│   │   ├── migrations/           # PostgreSQL baseline migration
│   │   ├── schema.prisma         # PostgreSQL Prisma models
│   │   ├── seed.ts               # Non-destructive, idempotent demo seed
│   │   └── import-sqlite.ts      # One-time read-only SQLite to Neon import
│   ├── src/
│   │   ├── ai/                   # Language, Intent, Knowledge Retriever & Response Generator
│   │   ├── config/               # DB & Env Configurations
│   │   ├── controllers/          # Express Controllers
│   │   ├── middleware/           # JWT Auth, Zod Validation, Rate Limiter, Error Handler
│   │   ├── routes/               # REST API Routes
│   │   ├── services/             # Unified Message Pipeline, WhatsApp API, Socket.IO
│   │   ├── utils/                # Logger & Message Deduplicator
│   │   ├── app.ts                # Express App Setup
│   │   └── server.ts             # HTTP & Socket Server Entry point
│   ├── tests/                    # Jest Automated Test Suite
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── app/                      # Next.js App Router Pages
│   ├── components/               # Inbox, Sidebar, Header, Simulator & Message Bubbles
│   ├── context/                  # AuthContext Provider
│   ├── hooks/                    # Socket.IO & Auth Hooks
│   ├── services/                 # Axios API Client
│   ├── types/                    # TypeScript Data Interfaces
│   ├── package.json
│   └── tailwind.config.js
├── .env.example                  # Environment Template
└── README.md
```

---

## Neon PostgreSQL Setup

The backend uses Prisma 5.22 with PostgreSQL. `DATABASE_URL` is the Neon pooled
connection for application queries; `DIRECT_URL` is the unpooled connection
Prisma uses for schema migrations. SQLite is retained only as the read-only
source backup at `backend/prisma/dev.db`.

1. In the Neon Console, select the **Smart AI** project, the **production**
   branch, and the `neondb` database.
2. Select **Connect** and copy the pooled connection string for
   `DATABASE_URL`. It uses Neon’s pooler hostname.
3. Turn off the connection-pooling option in the same Connect dialog and copy
   the direct connection string for `DIRECT_URL`.
4. If `backend/.env` does not exist, create it from the root `.env.example`.
   If it already exists, preserve it and update only `DATABASE_URL` and
   `DIRECT_URL` with the actual Neon connection strings. Keep the existing
   backend JWT, AI provider, and WhatsApp values. Never put database URLs or
   backend secrets in a frontend environment file.
5. Use a URL-encoded password if it contains reserved URL characters. Both
   URLs should include `sslmode=require`.

```env
DATABASE_URL="paste-your-Neon-pooled-URL-here"
DIRECT_URL="paste-your-Neon-direct-URL-here"
```

There is no Prisma migration history in this repository yet. The initial
migration under `backend/prisma/migrations` is a PostgreSQL baseline generated
from the existing Prisma schema. On a **new, empty** Neon database, apply it
with `npm run prisma:deploy`. If the Neon database already contains tables,
first compare its schema to `schema.prisma` from `backend`:

```powershell
npx prisma migrate diff --from-url "$env:DIRECT_URL" --to-schema-datamodel prisma/schema.prisma --exit-code
```

Only when that diff confirms the existing schema matches, mark the baseline
applied with `npx prisma migrate resolve --applied 20261115212100_init`.
This records the baseline without executing its `CREATE TABLE` statements.
Do not run `prisma db push` against an existing database or use a reset
command.

The SQLite backup currently contains rows across all eight Prisma models. To
copy them while preserving IDs, timestamps, and relationships, apply the
baseline to an empty Neon database and run `npm run prisma:import-sqlite`.
The importer opens `dev.db` read-only and performs the import in one
transaction. It refuses to run if Neon already contains application records;
it never deletes or overwrites records. Keep the SQLite file as a backup.

## Quick Start

### Prerequisites

- Node.js 20 or newer and npm
- Neon PostgreSQL pooled and direct connection strings

### 1. Configure and start the backend

```powershell
cd backend
npm install
if (!(Test-Path .env)) { Copy-Item ..\.env.example .env }
# Update only DATABASE_URL and DIRECT_URL in .env; preserve the other values.
npm run prisma:generate
npm run prisma:deploy
npm run prisma:import-sqlite
npm run prisma:seed
npm run dev
```

The importer is optional if you intentionally do not want the local SQLite
demo data. Seed is idempotent and only creates missing demo rows and accounts;
it does not clear or reset the database. Existing admin/agent passwords are
not overwritten by seeding.

### 2. Configure and start the frontend

```powershell
cd frontend
npm install
# Optionally copy .env.example to .env.local and set NEXT_PUBLIC_BACKEND_URL.
npm run dev
```

The dashboard runs at `http://localhost:3000`, the API at
`http://localhost:5000`, and the database health check at
`http://localhost:5000/health/db`.

### Database troubleshooting

- Backend startup explicitly requires `DATABASE_URL`, `DIRECT_URL`, and
  `JWT_SECRET`; it does not fall back to SQLite.
- `DATABASE_URL` should be the pooled Neon URL; `DIRECT_URL` should be the
  direct/unpooled URL. Verify the selected Neon branch and database, network
  access, password URL-encoding, and `sslmode=require`.
- Run `npm run prisma:status` to inspect migration state. If the baseline
  tables already exist, do not deploy the initial migration over them; verify
  the schema and baseline it as described above.
- Check `/health/db` for a database connection status. The backend logs a
  startup error and does not listen if it cannot connect.
- `dev.db` is a backup and must not be deleted to repair Neon.

### Authentication troubleshooting

- Confirm the backend is listening on port 5000 and
  `frontend/.env.local` has the correct `NEXT_PUBLIC_BACKEND_URL` if the
  backend is hosted elsewhere.
- Confirm `/health/db` is connected, then run `npm run prisma:seed` to create
  missing demo accounts. Seeding does not reset existing users or passwords.
- A `401` means the email/password do not match the stored account; a `400`
  means the email or password input is invalid. A network error usually means
  the frontend cannot reach the backend.
- The dashboard validates the JWT against `/api/auth/me` and redirects
  unauthenticated users to `/login`; navigation alone does not grant access.

---

## 🔐 Development Credentials

Log in to the dashboard at `http://localhost:3000/login` with:

- **Lead Admin**: `admin@smartreply.ai` / `Admin123!`
- **Support Agent**: `agent@smartreply.ai` / `Agent123!`

---

## ⚡ Using the Development Message Simulator

You can test the full AI pipeline without setting up Meta WhatsApp API keys:

1. Log into the dashboard.
2. Click **Dev Simulator** in the sidebar (or visit `http://localhost:3000/simulator`).
3. Select a preset query such as:
   - `Hi, where is my order ORD1025?` (Verifies database order status lookup)
   - `I want to speak with a human support agent` (Triggers human takeover mode & escalation)
   - `ආයුබෝවන්, මගේ ඇණවුම කොහේද?` (Verifies Sinhala language processing)
4. Click **Dispatch Simulated Message**.
5. Observe the live execution result, intent classification, and navigate to **WhatsApp Inbox** to see real-time Socket.IO chat updates.

---

## 🌐 Meta WhatsApp Cloud API Integration Setup

To connect SmartReply AI to a real WhatsApp Business phone number, follow these steps:

### Prerequisites
- Meta Developer Account ([developers.facebook.com](https://developers.facebook.com))
- WhatsApp Business Account
- Backend running and publicly accessible (via ngrok for local development)

### Step-by-Step Configuration

**1. Create / Select Meta App**
   - Go to [Meta for Developers](https://developers.facebook.com)
   - Click "My Apps" → "Create App" (if needed)
   - Choose "Business" app type
   - Enter app name (e.g., "SmartReply AI WhatsApp")

**2. Add WhatsApp Product**
   - In your app dashboard, find "Add Product"
   - Search for "WhatsApp" and add **WhatsApp Business Platform**
   - Click "Set Up" on the WhatsApp product

**3. Get Test Phone Number**
   - In WhatsApp Business Platform settings, navigate to **Getting Started**
   - You'll see a test phone number and QR code for testing
   - Add test recipient phone numbers to send test messages

**4. Retrieve API Credentials**
   - Go to **API Setup** or **Credentials** section
   - Copy your:
     - **Phone Number ID** (e.g., `123456789012345`)
     - **Business Account ID** (e.g., `987654321098765`)
     - **Temporary Access Token** (or generate a Permanent Token for production)

**5. Configure Environment Variables**
   - Open `backend/.env`
   - Update with your credentials:
   ```env
   WHATSAPP_ACCESS_TOKEN="EAAG..."          # Your permanent access token
   WHATSAPP_PHONE_NUMBER_ID="123456789012345"
   WHATSAPP_BUSINESS_ACCOUNT_ID="987654321098765"
   WHATSAPP_VERIFY_TOKEN="smartreply_verify_token_secret"
   META_APP_SECRET="your_app_secret"        # Found in App Settings → Basic
   ```

**6. Expose Backend to Internet**
   - For local development, use ngrok:
   ```bash
   ngrok http 5000
   ```
   - Copy your ngrok URL (e.g., `https://abc123.ngrok-free.app`)

**7. Configure Webhook Callback URL**
   - In Meta App Dashboard → WhatsApp → Configuration
   - Set **Callback URL**:
     ```
     https://<your-ngrok-url>/api/webhooks/whatsapp
     ```
   - Set **Verify Token**:
     ```
     smartreply_verify_token_secret
     ```
   - Click "Verify and Save"

**8. Subscribe to Webhook Events**
   - In the same Webhook section, under **Webhook Fields**, enable:
     - ✅ `messages` (receive incoming customer messages)
     - ✅ `message_template_status_update` (receive delivery/read status)
   - Click "Subscribe"

**9. Add Test Recipient**
   - Go to **Phone Numbers** section
   - Add test phone numbers that can receive messages from your test account

**10. Send Test Message**
   - Use the SmartReply AI Simulator OR send a real message from your test phone
   - Verify the message appears in SmartReply Dashboard
   - Check that responses are sent back to WhatsApp

### Webhook Integration Status
Check integration status at **Settings** → **Integration Status** to verify:
- ✅ **Database**: PostgreSQL connection
- ✅ **Groq**: AI engine connectivity
- ✅ **WhatsApp**: Meta API connection status
- ✅ **Socket.IO**: Real-time dashboard updates

### Security Notes
- Never commit `.env` with real credentials to version control
- Use Permanent Access Tokens for production (not Temporary)
- Rotate tokens regularly
- Keep `META_APP_SECRET` secure for webhook signature verification

---

## 🧪 Running Automated Tests

To run the backend Jest unit & integration test suite:

```bash
cd backend
npm test
```

Tests cover:
- Authentication & JWT Protection
- Webhook Challenge Verification & Event Parsing
- Intent Classification & Language Detection
- Deduplication Logic

---

## 📄 License

ISC License — Built for SmartReply AI Platform.
