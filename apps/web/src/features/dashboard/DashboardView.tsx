import React, { useState } from 'react';
import { 
  DollarSign, 
  Package, 
  AlertTriangle, 
  History, 
  PlusCircle, 
  FileDown,
  ArrowRightLeft,
  Sliders,
  TrendingUp,
  Boxes,
  ArrowUpRight,
  ClipboardList
} from 'lucide-react';
import { StorageService } from '../../services/storage';

interface DashboardViewProps {
  onOpenReceiveModal: () => void;
  onOpenIssueModal: () => void;
  onOpenTransferModal: () => void;
  onOpenAdjustModal: () => void;
  onNavigateToTab: (tab: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenReceiveModal,
  onOpenIssueModal,
  onOpenTransferModal,
  onOpenAdjustModal,
  onNavigateToTab
}) => {
  const [activePanelTab, setActivePanelTab] = useState<'inventory' | 'orders' | 'ledger'>('inventory');
  const [quickActionMenuOpen, setQuickActionMenuOpen] = useState(false);

  const items = StorageService.getItems();
  const warehouses = StorageService.getWarehouses();
  const stockList = StorageService.getStockBalances();
  const movements = StorageService.getStockMovements();
  const orders = StorageService.getProductionOrders();
  const activeOrders = orders.filter(o => o.status !== 'COMPLETED');

  // Metrics
  const totalValue = stockList.reduce((acc, curr) => {
    const itm = items.find(i => i.id === curr.item_id);
    return acc + (curr.current_quantity * (itm?.standard_cost || 0));
  }, 0);

  const lowStockItems = stockList.filter(s => {
    const itm = items.find(i => i.id === s.item_id);
    return itm && s.current_quantity <= itm.safety_stock;
  });

  return (
    <div>
      {/* Header Banner - Calm, Uncluttered */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Operations Dashboard</h1>
          <p className="page-subtitle">
            Real-time manufacturing execution, warehouse inventory balances, and immutable stock audit trail.
          </p>
        </div>

        {/* Primary Action Button with Dropdown Menu */}
        <div className="page-actions" style={{ position: 'relative' }}>
          <button 
            className="btn btn-primary"
            onClick={() => setQuickActionMenuOpen(!quickActionMenuOpen)}
          >
            <PlusCircle size={15} />
            <span>Record Movement</span>
          </button>

          {quickActionMenuOpen && (
            <div className="dropdown-menu">
              <button
                className="dropdown-item"
                onClick={() => { setQuickActionMenuOpen(false); onOpenReceiveModal(); }}
              >
                <PlusCircle size={14} style={{ color: 'var(--accent-emerald)' }} />
                <span>Receive Goods (Inward)</span>
              </button>
              <button
                className="dropdown-item"
                onClick={() => { setQuickActionMenuOpen(false); onOpenIssueModal(); }}
              >
                <FileDown size={14} style={{ color: 'var(--primary)' }} />
                <span>Issue to Production</span>
              </button>
              <button
                className="dropdown-item"
                onClick={() => { setQuickActionMenuOpen(false); onOpenTransferModal(); }}
              >
                <ArrowRightLeft size={14} style={{ color: 'var(--accent-purple)' }} />
                <span>Warehouse Transfer</span>
              </button>
              <button
                className="dropdown-item"
                onClick={() => { setQuickActionMenuOpen(false); onOpenAdjustModal(); }}
              >
                <Sliders size={14} style={{ color: 'var(--accent-amber)' }} />
                <span>Cycle Count Audit</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Metric Cards - Flat, Clean, High Legibility */}
      <div className="metrics-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Inventory Valuation</span>
            <DollarSign size={15} style={{ color: 'var(--primary)' }} />
          </div>
          <div className="kpi-value">
            ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="kpi-footer">
            <TrendingUp size={12} style={{ color: 'var(--accent-emerald)' }} />
            <span>Reconciled across {warehouses.length} warehouses</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Catalog SKUs</span>
            <Package size={15} style={{ color: 'var(--text-dim)' }} />
          </div>
          <div className="kpi-value">
            {items.length}
          </div>
          <div className="kpi-footer">
            <span>Finished Goods & Raw Materials</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Reorder Alerts</span>
            <AlertTriangle 
              size={15} 
              style={{ color: lowStockItems.length > 0 ? 'var(--accent-amber)' : 'var(--text-dim)' }} 
            />
          </div>
          <div 
            className="kpi-value" 
            style={{ color: lowStockItems.length > 0 ? 'var(--accent-amber)' : '#fff' }}
          >
            {lowStockItems.length}
          </div>
          <div className="kpi-footer">
            <span>{lowStockItems.length > 0 ? 'Items below safety threshold' : 'All buffer stocks optimal'}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Audited Transactions</span>
            <History size={15} style={{ color: 'var(--text-dim)' }} />
          </div>
          <div className="kpi-value">
            {movements.length}
          </div>
          <div className="kpi-footer">
            <span>Immutable double-entry ledger</span>
          </div>
        </div>
      </div>

      {/* End-to-End Manufacturing Flow Strip */}
      <div className="flow-strip">
        <button className="flow-step-pill" onClick={() => onNavigateToTab('bom')}>
          <div className="flow-step-num">01</div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>Define BOM & Routing</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>Recipes, scrap & stations</div>
          </div>
        </button>
        <button className="flow-step-pill" onClick={() => onNavigateToTab('inventory')}>
          <div className="flow-step-num">02</div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>Verify Stock Ledger</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>Double-entry yard balance</div>
          </div>
        </button>
        <button className="flow-step-pill" onClick={() => onNavigateToTab('orders')}>
          <div className="flow-step-num">03</div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>Release Work Orders</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>Batch traveler & WIP</div>
          </div>
        </button>
        <button className="flow-step-pill" onClick={() => onNavigateToTab('workflows')}>
          <div className="flow-step-num">04</div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>Configure Workflows</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>Adapt industry without code</div>
          </div>
        </button>
      </div>

      {/* Main Focus Panel: Clean Segmented View */}
      <div className="card" style={{ padding: 0 }}>
        {/* Panel Header & Segmented Tabs */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div className="segmented-control">
            <button
              className={`segmented-btn ${activePanelTab === 'inventory' ? 'active' : ''}`}
              onClick={() => setActivePanelTab('inventory')}
            >
              <Boxes size={14} />
              <span>Warehouse Stock Balances</span>
              {lowStockItems.length > 0 && (
                <span className="status-dot status-dot-amber" title="Low stock warning" />
              )}
            </button>
            <button
              className={`segmented-btn ${activePanelTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActivePanelTab('orders')}
            >
              <ClipboardList size={14} />
              <span>Active Orders ({activeOrders.length})</span>
            </button>
            <button
              className={`segmented-btn ${activePanelTab === 'ledger' ? 'active' : ''}`}
              onClick={() => setActivePanelTab('ledger')}
            >
              <History size={14} />
              <span>Recent Ledger Activity</span>
            </button>
          </div>

          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigateToTab(activePanelTab === 'orders' ? 'orders' : 'inventory')}
          >
            <span>Open Full View</span>
            <ArrowUpRight size={13} />
          </button>
        </div>

        {/* Tab 1: Current Warehouse Balances */}
        {activePanelTab === 'inventory' && (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="mfgos-table">
              <thead>
                <tr>
                  <th>Item SKU & Description</th>
                  <th>Warehouse Location</th>
                  <th>On-Hand Stock</th>
                  <th>Safety Threshold</th>
                  <th>Inventory Status</th>
                </tr>
              </thead>
              <tbody>
                {stockList.map(stock => {
                  const itm = items.find(i => i.id === stock.item_id);
                  const wh = warehouses.find(w => w.id === stock.warehouse_id);
                  const isLow = itm && stock.current_quantity <= itm.safety_stock;

                  return (
                    <tr key={stock.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{itm?.name}</div>
                        <span className="sku-tag" style={{ marginTop: 2 }}>{itm?.sku}</span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-muted)' }}>{wh?.name}</span>
                      </td>
                      <td>
                        <strong style={{ fontSize: '0.9rem', color: isLow ? 'var(--accent-amber)' : '#fff', fontFamily: 'var(--font-mono)' }}>
                          {stock.current_quantity}
                        </strong>{' '}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{itm?.uom}</span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                          {itm?.safety_stock} {itm?.uom}
                        </span>
                      </td>
                      <td>
                        <div className="status-pill">
                          <span className={`status-dot ${isLow ? 'status-dot-amber' : 'status-dot-emerald'}`} />
                          <span style={{ color: isLow ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                            {isLow ? 'Reorder Warning' : 'Optimal Level'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Active Production Orders */}
        {activePanelTab === 'orders' && (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="mfgos-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Product</th>
                  <th>Batch Lot</th>
                  <th>Progress</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeOrders.length > 0 ? activeOrders.map(ord => {
                  const prod = items.find(i => i.id === ord.product_item_id);
                  const pct = ord.target_quantity > 0 ? Math.min(100, Math.round((ord.completed_quantity / ord.target_quantity) * 100)) : 0;
                  return (
                    <tr key={ord.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                        {ord.order_number}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{prod?.name}</div>
                        <span className="sku-tag" style={{ marginTop: 2 }}>{prod?.sku}</span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                        {ord.batch_lot_number}
                      </td>
                      <td style={{ minWidth: 150 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: 4 }}>
                          <span style={{ color: '#fff', fontWeight: 600 }}>{ord.completed_quantity} / {ord.target_quantity} pcs</span>
                          <span style={{ color: 'var(--text-dim)' }}>{pct}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--primary)' }} />
                        </div>
                      </td>
                      <td>
                        <div className="status-pill">
                          <span className={`status-dot ${ord.status === 'IN_PROGRESS' ? 'status-dot-sky' : 'status-dot-amber'}`} />
                          <span>{ord.status.replace('_', ' ')}</span>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No active orders on the shop floor.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Recent Ledger Activity */}
        {activePanelTab === 'ledger' && (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="mfgos-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Type</th>
                  <th>Item SKU</th>
                  <th>Quantity Shift</th>
                  <th>Reference Document</th>
                  <th>Operator</th>
                </tr>
              </thead>
              <tbody>
                {movements.slice(0, 8).map(m => {
                  const itm = items.find(i => i.id === m.item_id);
                  const isIn = m.quantity > 0;

                  return (
                    <tr key={m.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
                        {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td>
                        <span className="sku-tag" style={{ textTransform: 'uppercase' }}>
                          {m.movement_type}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: '#fff' }}>{itm?.sku}</span>
                      </td>
                      <td>
                        <strong 
                          style={{ 
                            fontFamily: 'var(--font-mono)', 
                            color: isIn ? 'var(--accent-emerald)' : 'var(--accent-rose)' 
                          }}
                        >
                          {isIn ? `+${m.quantity}` : m.quantity}
                        </strong>{' '}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{itm?.uom}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {m.reference_id || '—'}
                      </td>
                      <td style={{ color: 'var(--text-dim)' }}>
                        {m.created_by_name || 'System Operator'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
