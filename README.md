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
- **Database**: PostgreSQL (or SQLite local dev via Prisma ORM).
- **AI**: OpenAI GPT-4o-mini API + Controlled RAG Engine.
- **Messaging**: Meta WhatsApp Business Cloud API.

---

## 📁 Repository Structure

```
SmartReply AI/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma         # Prisma Models (User, Customer, Conversation, Message, FAQ, Order, etc.)
│   │   └── seed.ts               # Database Seed Script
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

## 🚀 Quick Start & Installation

### Prerequisites

- Node.js (v18.x or v20.x recommended)
- npm or yarn

### 1. Clone & Setup Backend

```bash
cd backend
npm install
```

Copy environment variables:

```bash
cp ../.env.example .env
```

Generate Prisma Client & Seed Database:

```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
```

Start Backend Server:

```bash
npm run dev
```

The backend server will run on `http://localhost:5000`.

### 2. Setup Frontend

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

The Next.js dashboard will run on `http://localhost:3000`.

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
