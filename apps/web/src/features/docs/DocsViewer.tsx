import React, { useState } from 'react';
import { 
  FileText, 
  Map, 
  Layers, 
  Database, 
  CheckSquare, 
  ExternalLink,
  Code
} from 'lucide-react';

export const DocsViewer: React.FC = () => {
  const [selectedDoc, setSelectedDoc] = useState<'roadmap' | 'problem' | 'srs' | 'architecture' | 'database' | 'testing'>('roadmap');

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Architecture & Engineering Blueprint</h1>
          <p className="page-subtitle">
            Formal technical specifications, IEEE SRS models, relational database schemas, and milestone deliverables.
          </p>
        </div>

        <div className="page-actions">
          <a 
            href="https://github.com/VashimSipai/mfgos" 
            target="_blank" 
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <Code size={14} />
            <span>GitHub Repository</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Doc Navigation Tabs */}
      <div className="tab-list">
        <button 
          className={`tab-btn ${selectedDoc === 'roadmap' ? 'active' : ''}`}
          onClick={() => setSelectedDoc('roadmap')}
        >
          <Map size={15} />
          <span>16-Week Engineering Roadmap</span>
        </button>

        <button 
          className={`tab-btn ${selectedDoc === 'problem' ? 'active' : ''}`}
          onClick={() => setSelectedDoc('problem')}
        >
          <FileText size={15} />
          <span>Problem Statement & Value Prop</span>
        </button>

        <button 
          className={`tab-btn ${selectedDoc === 'srs' ? 'active' : ''}`}
          onClick={() => setSelectedDoc('srs')}
        >
          <CheckSquare size={15} />
          <span>IEEE 830 SRS Specification</span>
        </button>

        <button 
          className={`tab-btn ${selectedDoc === 'architecture' ? 'active' : ''}`}
          onClick={() => setSelectedDoc('architecture')}
        >
          <Layers size={15} />
          <span>System Architecture</span>
        </button>

        <button 
          className={`tab-btn ${selectedDoc === 'database' ? 'active' : ''}`}
          onClick={() => setSelectedDoc('database')}
        >
          <Database size={15} />
          <span>Relational Schema & Ledger</span>
        </button>

        <button 
          className={`tab-btn ${selectedDoc === 'testing' ? 'active' : ''}`}
          onClick={() => setSelectedDoc('testing')}
        >
          <CheckSquare size={15} />
          <span>Testing Strategy & Verification</span>
        </button>
      </div>

      {/* Document Content Container */}
      <div className="card" style={{ padding: 28, lineHeight: 1.7 }}>
        {selectedDoc === 'roadmap' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
                16-Week Master Engineering Development Roadmap
              </h2>
              <div className="status-pill">
                <span className="status-dot status-dot-emerald" />
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>Phase 1 & 2 Operational</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Phase 1 */}
              <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)' }}>
                    Phase 1 (Weeks 01 - 04): Foundation, Security, Master Data & Stock Ledger
                  </h3>
                  <span className="badge badge-emerald">COMPLETED</span>
                </div>
                <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--text-main)', fontSize: '0.8125rem' }}>
                  <li><strong>Week 01 — Specifications & Architecture:</strong> IEEE SRS, Monorepo layout, PostgreSQL schema design, and Git repository configuration.</li>
                  <li><strong>Week 02 — Multi-Tenant Schema & RBAC:</strong> Row-Level Security (RLS) policies, organization and plant hierarchy, user profile linking, and role boundaries.</li>
                  <li><strong>Week 03 — Master Data Management (MDM):</strong> Products, raw materials, units of measure, warehouses, work centers, suppliers, customers, and standard operations.</li>
                  <li><strong>Week 04 — Inventory Ledger & Central Dashboard:</strong> Immutable double-entry stock movement ledger, non-negative invariants, warehouse transfers, adjustments, and operations dashboard.</li>
                </ul>
              </div>

              {/* Phase 2 */}
              <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
                    Phase 2 (Weeks 05 - 08): Manufacturing Core, BOM, Routing & WIP Orders
                  </h3>
                  <span className="badge badge-emerald">COMPLETED</span>
                </div>
                <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                  <li><strong>Week 05:</strong> Multi-level Bill of Materials (BOM) creation, revision control, and automated material explosion.</li>
                  <li><strong>Week 06:</strong> Manufacturing routing sequences, work center scheduling, and hourly capacity planning.</li>
                  <li><strong>Week 07:</strong> Production order releases, shortage detection, and transactional material reservation.</li>
                  <li><strong>Week 08:</strong> Shop-floor operation execution, cycle time tracking, and scrap/defect classification.</li>
                </ul>
              </div>

              {/* Phase 3 */}
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
                    Phase 3 (Weeks 09 - 12): Configurable Workflow Engine & Flutter Mobile Offline Sync
                  </h3>
                  <span className="badge badge-cyan">SCHEDULED</span>
                </div>
                <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--text-dim)', fontSize: '0.8125rem' }}>
                  <li><strong>Week 09:</strong> Dynamic FSM workflow engine with visual administrative stage sequence builder.</li>
                  <li><strong>Week 10:</strong> Quality inspection templates, mandatory sign-off checkpoints, and transition history audit log.</li>
                  <li><strong>Week 11:</strong> Flutter mobile terminal development, operator task dispatching, and barcode/QR scanner integration.</li>
                  <li><strong>Week 12:</strong> Offline SQLite/Drift persistence, idempotent background synchronization, and conflict resolution.</li>
                </ul>
              </div>

              {/* Phase 4 */}
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
                    Phase 4 (Weeks 13 - 16): Executive Analytics, Hardening & Production GA
                  </h3>
                  <span className="badge badge-purple">SCHEDULED</span>
                </div>
                <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--text-dim)', fontSize: '0.8125rem' }}>
                  <li><strong>Week 13:</strong> Executive analytics dashboard with dynamic Recharts for throughput, scrap rates, and stock turnover.</li>
                  <li><strong>Week 14:</strong> Grounded AI operational insights for scrap anomaly detection and stockout burn rate warnings.</li>
                  <li><strong>Week 15:</strong> Stress testing, RLS security audit, concurrency testing, and sub-second performance optimization.</li>
                  <li><strong>Week 16:</strong> Production deployment (Vercel + Supabase), comprehensive documentation package, and release build verification.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {selectedDoc === 'problem' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
              Problem Statement & Core Value Proposition
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, color: 'var(--text-main)', fontSize: '0.875rem' }}>
              <p>
                <strong>The Operational Paradox in Modern Manufacturing:</strong> Small and Medium discrete manufacturing enterprises (precision machining, timber fabrication, textile finishing) face a severe operational trilemma:
              </p>
              <div style={{ background: 'var(--bg-subtle)', padding: 16, borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--primary)' }}>
                <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <li><strong>Commercial ERP Rigidity:</strong> Monolithic solutions (SAP, Oracle) demand exorbitant licensing and force rigid workflows that fail to reflect agile SME shop-floor operations.</li>
                  <li><strong>Custom Software Fragility:</strong> Bespoke applications hardcode stage transitions in code. Introducing a new turning or heat treatment stage requires software redeployment.</li>
                  <li><strong>Spreadsheet Blind Spots:</strong> Disconnected paper travelers and Excel logs cause phantom inventory, delayed stockout discoveries, and zero audit traceability.</li>
                </ol>
              </div>
              <p>
                <strong>MFGOS Solution:</strong> Decouples the manufacturing execution pipeline from software code. By storing production routing, required roles, and gating quality checks as database entities, one unified platform executes high-precision machining, custom furniture fabrication, or textile processing seamlessly.
              </p>
            </div>
          </div>
        )}

        {selectedDoc === 'srs' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
              IEEE 830-1998 Software Requirements Specification (Summary)
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 14, fontSize: '0.8125rem' }}>
              Full specification available in <code className="sku-tag">docs/srs.md</code> in the repository root.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
              <div style={{ background: 'var(--bg-subtle)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <h4 style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: 6 }}>FR-INV-01: Immutable Ledger</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Every stock shift MUST record an immutable entry in <code className="sku-tag">stock_movements</code>. Destructive total overrides are prohibited.
                </p>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <h4 style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: 6 }}>FR-INV-03: Non-Negative Invariant</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Database transactions abort with <code className="sku-tag">ERR_INSUFFICIENT_STOCK</code> if any operation attempts to drive stock below zero.
                </p>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <h4 style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: 6 }}>FR-ENG-01: Dynamic FSM Routing</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Workflows, stages, required operator roles, and quality checks are metadata-driven and dynamically loaded at runtime.
                </p>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <h4 style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: 6 }}>FR-MOB-01: Offline-First Drift</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Flutter terminal persists assigned jobs to local SQLite via Drift with UUID v4 idempotency keys for automatic replay upon reconnect.
                </p>
              </div>
            </div>
          </div>
        )}

        {selectedDoc === 'architecture' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
              Modular Monolith & Topology Architecture
            </h2>
            <div style={{ background: 'var(--bg-subtle)', padding: 16, borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', overflowX: 'auto' }}>
              <pre>{`MFGOS PLATFORM TOPOLOGY:
========================================================================
Management Web (React + TS + Vite)   <-->   Supabase PostgREST Gateway
Mobile Shop Terminal (Flutter + Dart) <-->   Local Drift (SQLite) & Queue
PostgreSQL 15+ Core:
  ├── Row-Level Security (Tenant Isolation via auth.uid())
  ├── Double-Entry Stock Movement Ledger
  ├── Dynamic Workflow Finite State Machine
  └── Atomic Stored Procedures & Invariant Triggers
========================================================================`}</pre>
            </div>
          </div>
        )}

        {selectedDoc === 'database' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
              Database Schema & Double-Entry Ledger
            </h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              The schema enforces multi-tenant isolation, immutable stock audit trails, and atomic inventory shifts:
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="sku-tag">organizations</span>
              <span className="sku-tag">plants</span>
              <span className="sku-tag">organization_members</span>
              <span className="sku-tag">items</span>
              <span className="sku-tag">warehouses</span>
              <span className="sku-tag">stock_movements</span>
              <span className="sku-tag">item_warehouse_stock</span>
              <span className="sku-tag">workflows</span>
              <span className="sku-tag">workflow_stages</span>
              <span className="sku-tag">production_orders</span>
            </div>
          </div>
        )}

        {selectedDoc === 'testing' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
              Testing Strategy & Operational Verification
            </h2>
            <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 16 }}>
              <h4 style={{ color: 'var(--accent-emerald)', fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>
                The 10-Step Operational Verification Flow:
              </h4>
              <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.75rem', color: 'var(--text-main)' }}>
                <li>Log in as Super Admin; showcase multi-plant and organization switcher.</li>
                <li>Inspect Industrial Gear master record and associated raw materials.</li>
                <li>Receive 500 kg Alloy Steel into Raw Materials Yard; inspect real-time ledger timestamp.</li>
                <li>Display Configurable Workflow Builder: show 5-stage precision turning route.</li>
                <li>Release Order #PO-2026-001 for 100 Industrial Gears.</li>
                <li>Issue materials to production; verify negative stock prevention trigger.</li>
                <li>Record operator execution: 96 accepted, 4 scrap.</li>
                <li>Quality Inspector records CMM sign-off; approve batch.</li>
                <li>Verify finished goods stock increments by exactly +96 units.</li>
                <li>Switch to Furniture Workflow and prove configurability without changing code!</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
