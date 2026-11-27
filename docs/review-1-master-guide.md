# MFGOS — Complete Project Guide (From Scratch to Review 1)

> **Project Title:** MFGOS (Configurable Manufacturing Operations System)  
> **Purpose of This Document:** Everything you need to understand the entire project from zero, explain it clearly to any reviewer, run a smooth live demo in **Review 1**, and answer viva/panel questions with confidence.

---

## 1. What is MFGOS in One Simple Sentence?

**MFGOS** is a smart factory operating system made of a **Web Portal (for Managers)** and a **Mobile App (for Shop-Floor Machine Operators)** that replaces messy paper job cards and Excel sheets, tracks every piece of raw material without errors, and adapts to different industries (like Metal Machining or Wood Furniture) without rewriting code.

---

## 2. How Many Apps & Parts Are in This Project? (And How They Work Together)

MFGOS is organized as a **Monorepo** with **3 core layers**:

| Component | Folder | Technology | Who Uses It? | Main Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. Web Management Portal** | `apps/web` | React 18, TypeScript, Vite | Factory Owners, Production Managers, Warehouse Managers | Planning, Master Data, BOM recipes, Routings, Stock Ledger, Creating Work Orders, Configuring Workflows. |
| **2. Mobile Factory Terminal** | `apps/mobile` | Flutter (Dart), Material 3 | CNC Machine Operators, Quality Inspectors, Yard Staff | Scanning Work Order barcodes, logging `+1 PASS` / `+1 SCRAP` at the machine, advancing routing steps, working **offline** in Wi-Fi dead zones. |
| **3. Database & Security Core** | `supabase` | PostgreSQL 15, RLS, PL/pgSQL | Both Web & Mobile | Multi-tenant data isolation (Plant A cannot see Plant B), immutable double-entry stock ledger, atomic inventory rules. |

### How They Work Together (End-to-End Flow)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    1. WEB PORTAL (Manager's Desk)                       │
│  • Setup Items, Warehouses, Machines (Master Data)                      │
│  • Define Product Recipe (BOM) & Machine Sequence (Routing)             │
│  • Receive Raw Steel into Warehouse (Double-Entry Stock Ledger)         │
│  • Release Production Order (auto-checks Material Readiness)            │
│  • Print Job Traveler Slip with Order Barcode (*PO-2026-001*)           │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
                  Shared PostgreSQL / Sync Layer
                                │
┌───────────────────────────────▼─────────────────────────────────────────┐
│                  2. MOBILE TERMINAL (Factory Floor)                     │
│  • Operator scans Job Traveler Barcode (*PO-2026-001*)                  │
│  • Terminal loads active Machine & Routing Step (e.g. CNC Turning)      │
│  • Operator taps +1 PASS / +5 PASS / +1 SCRAP (with defect reason)      │
│  • Works OFFLINE if factory Wi-Fi drops → queues & syncs on reconnect   │
│  • Completes step → automatically advances to Quality Gate (QC)         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. What Real-World Problems Does MFGOS Solve?

| Real-World Factory Problem | How Factories Currently Fail | How MFGOS Solves It |
| :--- | :--- | :--- |
| **1. Rigid Legacy ERPs** | SAP/Oracle cost lakhs and take months to customize. Changing a production step requires hiring developers. | **Configurable Workflow Engine:** Managers switch between *Precision CNC Machining* and *Wood Furniture Assembly* or add a *QC Gate* directly from the UI—zero code changes. |
| **2. "Phantom Inventory" & Stockouts** | Excel sheets aren't updated in real time. Managers release an order only to find out 3 hours later that steel bars ran out. | **Double-Entry Stock Ledger + BOM Readiness Check:** Every stock change is an immutable audit record, and creating a Work Order immediately checks `Required vs. Yard Available`. |
| **3. Paper Travelers & Zero Traceability** | Paper job cards get oily, lost, or unreadable. If a gear fails at a customer site, nobody knows which batch or operator made it. | **Digital Job Traveler + Heat/Batch Lot Tracking:** Every order tracks batch lot IDs, operator names, step counts, and scrap root causes (`TOOL_WEAR`, `DIMENSION_OUT_OF_SPEC`). |
| **4. Factory Floor Wi-Fi Dead Zones** | Steel walls and basements kill Wi-Fi. Web-only ERPs freeze, forcing operators back to pen & paper. | **Offline-First Mobile Terminal:** Operators keep logging `+1 PASS` and `+1 SCRAP` offline; transactions queue locally and sync automatically when signal returns. |

---

## 4. What Is Implemented Till Review 1 vs. Review 2?

Our 16-week roadmap has **4 Phases**. Here is the exact split:

### Implemented Till Review 1 (Phases 1 & 2 — Weeks 01 to 08 + Core Previews)
1. **Multi-Tenant Architecture & RBAC Auth:**
   - PostgreSQL schema with Row-Level Security (`organizations`, `plants`, `user_profiles`, `roles`).
   - Web Organization & Plant Switcher + Demo IAM Role Switcher (`Super Admin`, `Production Manager`, `Operator`, `Warehouse Manager`, `QC Inspector`).
   - Mobile Operator Badge Login (`auth_screen.dart`).
2. **Master Data Management (MDM):**
   - Full catalog for Finished Goods, Raw Materials, Warehouses, Work Centers (machines with hourly costs), Suppliers, Customers, and Standard Operations.
3. **Immutable Double-Entry Stock Ledger:**
   - Receive Goods (Inward), Issue to Production, Warehouse Transfer, and Cycle Count Audit.
   - Low-stock safety threshold alerts (`Reorder Warning`).
   - Mobile Quick Stock Receive / Floor Issue (`inventory_screen.dart`).
4. **Bill of Materials (BOM) & Batch Explosion Engine:**
   - Multi-component recipes with scrap percentage (`+4%`) and rolled-up unit cost.
   - Live Batch Explosion calculator on both Web and Mobile (`Materials Ready` vs `Shortage`).
5. **Routings & Production Order Execution:**
   - Sequential station routings (`Turning → Hobbing → CMM Inspection`) with setup/cycle times.
   - Production Order creation with live BOM readiness check, status tracking (`Released`, `In-Progress`, `Completed`), and Printable Job Traveler Slip.
6. **Flutter Shop-Floor Terminal & Offline Queue Showcase:**
   - Optical Barcode Scanner modal (`*PO-2026-001*`), dynamic active workstation display, `+1 PASS` / `+5 PASS` / `+1 SCRAP` with defect root-cause bottom sheet, `Complete Step & Advance`, and Offline Mode toggle with queue sync.
7. **Configurable Workflow Engine Showcase:**
   - Visual Finite State Machine comparing Precision Machining vs. Custom Wood Furniture, with live stage addition and QC Gate toggling.

---

### Planned for Review 2 (Phases 3 & 4 — Weeks 09 to 16)
1. **Live End-to-End Cloud Sync (Supabase + Drift SQLite):**
   - Replace in-memory/local demo storage with live bidirectional PostgreSQL sync over Supabase, backed by persistent Drift SQLite on Android/iOS with UUID idempotency keys.
2. **Dynamic Quality Inspection Template Builder:**
   - Custom tolerance forms (e.g., *"Outer Diameter: 48.00 ± 0.02 mm"*) that strictly block step completion until a `QC_INSPECTOR` digitally signs off.
3. **Executive Analytics Dashboard (Recharts):**
   - Interactive throughput trends, OEE (Overall Equipment Effectiveness) approximation, scrap pareto charts, and exportable CSV/PDF compliance reports.
4. **AI Operational Insights:**
   - LLM-grounded anomaly detection summarizing scrap spikes and predicting stockout dates from real PostgreSQL aggregates.
5. **Automated Integration Tests & Production Deployment:**
   - Multi-tenant RLS security verification tests, offline 50-item stress test, Vercel web deployment, and signed Android APK release.

---

## 5. Live Demo Script for Tomorrow's Review 1 (5 Minutes)

Follow this exact flow so the reviewers see the **complete story** effortlessly:

### Part A: Web Management Portal (3 Minutes)
1. **Dashboard:** Point out the 4-step operational flow strip (`01 BOM & Routing → 02 Stock Ledger → 03 Work Orders → 04 Workflow Engine`), live Inventory Valuation, and Reorder Alerts.
2. **Master Data & Inventory:** Click **"+ Record Movement" → Receive Goods** to show how stock updates create an immutable ledger entry (never overwriting numbers silently).
3. **BOM & Explosion:** Open **BOM & Explosion**, switch to **Batch Material Explosion Engine**, and increase batch size to show how scrap % and material shortages are calculated automatically.
4. **Production Orders:** Click **"Create Order"** to show the live **BOM Material Readiness** check inside the modal. Click the **Printer icon** on an order to show the **Job Traveler Slip** with barcode `*PO-2026-001*`.
5. **Workflow Engine:** Open **Workflow Engine**, switch from *Precision CNC Machining* to *Custom Wood Furniture Assembly*, and toggle a **QC Gate** to prove the system adapts to any industry without code changes.

### Part B: Flutter Mobile Terminal on Your Phone (2 Minutes)
1. **Scan Traveler:** Tap the **Scanner icon** in the top bar and select `PO-2026-001` to mount it to the workstation.
2. **Shop-Floor Execution:** Tap **`+1 PASS`** and **`+5 PASS`** to watch the order progress bar and operation count update immediately. Tap **`+1 SCRAP`**, pick `TOOL_WEAR`, and confirm.
3. **Offline Resilience:** Tap the **Cloud icon** in the top bar to switch to **Offline Mode** (amber banner appears). Tap **`+1 PASS`** twice—watch the SQLite queue counter climb (`2 transaction(s) queued`). Tap the Cloud icon again to reconnect and watch it sync!
4. **Advance Routing Step:** Tap **"Complete Step 2 & Advance"** to move the order into the purple **Quality Inspection Gate (`Zeiss CMM`)**.
5. **BOM & Inventory on Mobile:** Briefly show the **Inventory** tab (tap an item to adjust stock) and **BOM** tab (step batch size up to trigger a live `SHORTAGE` warning).

---

## 6. Expected Reviewer Questions & Best Answers

**Q1: Why did you build both a Web app and a Flutter Mobile app instead of just a responsive website?**
> **Answer:** Managers at desks need large tables for BOMs, multi-warehouse ledgers, and analytics (Web). Factory machine operators wear gloves, stand next to noisy CNC machines, and work in Wi-Fi dead zones where a browser tab fails. Flutter gives them 64px tactile buttons, native barcode scanning, and local offline queuing.

**Q2: What makes your system "Configurable" compared to a normal college inventory project?**
> **Answer:** Traditional apps hardcode statuses like `Cutting -> Welding`. In MFGOS, workflows, stages, required operator roles, and QC gates are data-driven records (`workflows` and `workflow_stages`). Switching from Metal Gear Machining to Wood Furniture happens purely through configuration without changing application code.

**Q3: How do you prevent negative stock or phantom inventory?**
> **Answer:** We use an **immutable double-entry `stock_movements` ledger** backed by PostgreSQL triggers (`20261014000002_inventory_ledger_functions.sql`). Every receipt, issue, or adjustment logs a signed delta with a reference document and operator ID, and rejects transactions that would drop stock below zero.

**Q4: How does multi-tenancy work? Can one company see another company's data?**
> **Answer:** Every table includes `organization_id` and `plant_id`. PostgreSQL **Row-Level Security (RLS)** policies (`20261014000001_initial_schema.sql`) enforce tenant isolation directly at the database layer so users can only query rows belonging to their organization.

**Q5: What happens if the operator loses Wi-Fi while recording production counts?**
> **Answer:** The mobile terminal switches to **Offline Mode**, queues each `+1 PASS`, `+1 SCRAP`, or stock adjustment with a unique ID and timestamp locally, and automatically drains and reconciles the queue when connectivity returns.

**Q6: How does BOM Material Explosion handle manufacturing waste?**
> **Answer:** Each BOM component defines a `scrap_percentage` (for example, `4%` on Alloy Steel Bar). Our explosion formula computes `unit_qty × batch_size × (1 + scrap_percentage / 100)` and compares that gross requirement against live warehouse balances.

**Q7: What is currently mocked/local vs. database-backed, and what is left for Review 2?**
> **Answer:** For Review 1, all PostgreSQL schemas, RLS policies, and ledger functions are authored in `supabase/migrations/`, while the Web and Mobile UIs run on synchronized local storage for fast, reliable offline/live demos. In **Review 2**, we connect live Supabase auth & real-time sync, add Drift SQLite persistence on mobile, build custom QC tolerance forms, and add Recharts + AI anomaly insights.
