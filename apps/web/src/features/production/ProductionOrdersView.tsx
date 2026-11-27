import React, { useState } from 'react';
import { 
  Play, 
  Plus, 
  Printer, 
  X,
  Search,
  CheckCircle2
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { 
  ProductionOrder, 
  ProductionOrderStatus, 
  DefectCategory
} from '../../types';

export const ProductionOrdersView: React.FC = () => {
  const [orders, setOrders] = useState<ProductionOrder[]>(StorageService.getProductionOrders());
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProductionOrderStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // New Order Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newProductId, setNewProductId] = useState('');
  const [newTargetQty, setNewTargetQty] = useState(100);
  const [newPriority, setNewPriority] = useState<'NORMAL' | 'HIGH' | 'URGENT'>('NORMAL');
  const [newBatchLot, setNewBatchLot] = useState('HEAT-2026-X1');
  const [newDueDate, setNewDueDate] = useState(
    new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0]
  );

  // Execution Modal
  const [executionModalOpen, setExecutionModalOpen] = useState(false);
  const [activeOrderToExecute, setActiveOrderToExecute] = useState<ProductionOrder | null>(null);
  const [completeStepQty, setCompleteStepQty] = useState<number>(5);
  const [scrapStepQty, setScrapStepQty] = useState<number>(0);
  const [defectReason, setDefectReason] = useState<DefectCategory>('DIMENSION_OUT_OF_SPEC');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dispatch Slip Modal
  const [dispatchSlipOrder, setDispatchSlipOrder] = useState<ProductionOrder | null>(null);

  const items = StorageService.getItems();
  const finishedGoods = items.filter(i => i.item_type === 'FINISHED_GOOD' || i.item_type === 'WIP_ASSEMBLY');
  const currentUser = StorageService.getCurrentUser();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const prodId = newProductId || (finishedGoods[0]?.id || items[0].id);

    const newOrder = StorageService.createProductionOrder({
      product_item_id: prodId,
      target_quantity: Number(newTargetQty),
      priority: newPriority,
      batch_lot_number: newBatchLot,
      due_date: newDueDate
    });

    setOrders(StorageService.getProductionOrders());
    setCreateModalOpen(false);
    showToast(`Successfully created production order ${newOrder.order_number}!`);
  };

  const handleOpenExecution = (order: ProductionOrder) => {
    setActiveOrderToExecute(order);
    setCompleteStepQty(5);
    setScrapStepQty(0);
    setExecutionModalOpen(true);
  };

  const handleAdvanceStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrderToExecute) return;

    const runningOp = activeOrderToExecute.operations.find(o => o.status === 'RUNNING') || activeOrderToExecute.operations[0];
    if (!runningOp) return;

    const updated = StorageService.advanceOrderOperation(
      activeOrderToExecute.id,
      runningOp.id,
      Number(completeStepQty),
      Number(scrapStepQty),
      scrapStepQty > 0 ? defectReason : undefined,
      currentUser.full_name
    );

    setOrders(StorageService.getProductionOrders());
    setActiveOrderToExecute(updated);
    showToast(`Logged execution for ${runningOp.operation_name}: +${completeStepQty} completed, +${scrapStepQty} scrap.`);

    if (updated.status === 'COMPLETED') {
      setExecutionModalOpen(false);
      showToast(`🎉 Order ${updated.order_number} fully completed and received into Finished Goods Warehouse!`);
    }
  };

  const handleReleaseOrder = (orderId: string) => {
    const updated = StorageService.releaseProductionOrder(orderId);
    setOrders(StorageService.getProductionOrders());
    showToast(`Released ${updated.order_number} to the shop-floor line.`);
  };

  const filteredOrders = orders.filter(o => {
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    const itm = items.find(i => i.id === o.product_item_id);
    const matchesSearch = o.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.batch_lot_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (itm?.sku || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (itm?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const activeCount = orders.filter(o => o.status === 'IN_PROGRESS' || o.status === 'RELEASED').length;
  const completedCount = orders.filter(o => o.status === 'COMPLETED').length;
  const totalScrapRecorded = orders.reduce((acc, curr) => acc + curr.scrap_quantity, 0);

  const renderStatusDot = (status: ProductionOrderStatus) => {
    switch (status) {
      case 'DRAFT': 
        return <div className="status-pill"><span className="status-dot status-dot-slate" /><span>Draft</span></div>;
      case 'PLANNED': 
        return <div className="status-pill"><span className="status-dot status-dot-sky" /><span>Planned</span></div>;
      case 'RELEASED': 
        return <div className="status-pill"><span className="status-dot status-dot-amber" /><span>Released</span></div>;
      case 'IN_PROGRESS': 
        return <div className="status-pill"><span className="status-dot status-dot-sky" /><span style={{ color: 'var(--primary)', fontWeight: 600 }}>In-Progress</span></div>;
      case 'COMPLETED': 
        return <div className="status-pill"><span className="status-dot status-dot-emerald" /><span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>Completed</span></div>;
      default: 
        return <div className="status-pill"><span className="status-dot status-dot-slate" /><span>{status}</span></div>;
    }
  };

  return (
    <div>
      {/* Toast Alert */}
      {toastMessage && (
        <div 
          className="toast-banner toast-banner-success"
          style={{
            position: 'fixed',
            top: 20,
            right: 24,
            zIndex: 1000,
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Production Orders & WIP Execution</h1>
          <p className="page-subtitle">
            Manufacturing work orders, shop-floor traveler advancement, material reservation, and scrap tracking.
          </p>
        </div>

        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setCreateModalOpen(true)}>
            <Plus size={15} />
            <span>Create Order</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics Strip - Calm, Flat, Borderless */}
      <div className="metrics-grid" style={{ marginBottom: 20 }}>
        <div className="kpi-card">
          <span className="kpi-label">Active Orders</span>
          <div className="kpi-value">{activeCount}</div>
          <div className="kpi-footer">Released / In Execution</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Completed Orders</span>
          <div className="kpi-value" style={{ color: 'var(--accent-emerald)' }}>{completedCount}</div>
          <div className="kpi-footer">Received into Finished Store</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Cumulative Scrap</span>
          <div className="kpi-value" style={{ color: totalScrapRecorded > 0 ? 'var(--accent-rose)' : '#fff' }}>
            {totalScrapRecorded} <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-dim)' }}>units</span>
          </div>
          <div className="kpi-footer">Classified defect root causes</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Active Routing Flow</span>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>ST-30Y → LC-280</div>
          <div className="kpi-footer">Primary machining line</div>
        </div>
      </div>

      {/* Control Strip: Segmented Filter & Search */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 18, flexWrap: 'wrap' }}>
        <div className="segmented-control">
          {(['ALL', 'RELEASED', 'IN_PROGRESS', 'COMPLETED'] as const).map(st => (
            <button
              key={st}
              className={`segmented-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === 'ALL' ? 'All Orders' : st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', width: 240 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
          <input 
            type="text"
            placeholder="Search order or batch #..."
            className="form-input"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 30 }}
          />
        </div>
      </div>

      {/* Orders Data Table */}
      <div className="table-wrapper">
        <table className="mfgos-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Product SKU</th>
              <th>Target Qty</th>
              <th>Progress</th>
              <th>Batch / Lot</th>
              <th>Status</th>
              <th>Due Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map(order => {
                const itm = items.find(i => i.id === order.product_item_id);
                const progressPct = order.target_quantity > 0 
                  ? Math.min(100, Math.round((order.completed_quantity / order.target_quantity) * 100))
                  : 0;

                return (
                  <tr key={order.id}>
                    <td>
                      <strong style={{ color: '#fff', fontFamily: 'var(--font-mono)' }}>{order.order_number}</strong>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)', marginTop: 2 }}>
                        Priority: {order.priority}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#fff' }}>{itm?.name}</div>
                      <span className="sku-tag" style={{ marginTop: 2 }}>{itm?.sku}</span>
                    </td>
                    <td>
                      <strong style={{ fontFamily: 'var(--font-mono)' }}>{order.target_quantity}</strong>{' '}
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{itm?.uom}</span>
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.75rem' }}>
                        <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>{order.completed_quantity} ok</span>
                        {order.scrap_quantity > 0 && (
                          <span style={{ color: 'var(--accent-rose)' }}>{order.scrap_quantity} scrap</span>
                        )}
                        <span style={{ color: 'var(--text-dim)' }}>{progressPct}%</span>
                      </div>
                      <div style={{ height: 4, background: 'var(--bg-subtle)', borderRadius: 2, overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            height: '100%', 
                            width: `${progressPct}%`, 
                            background: order.status === 'COMPLETED' ? 'var(--accent-emerald)' : 'var(--primary)' 
                          }} 
                        />
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      {order.batch_lot_number}
                    </td>
                    <td>
                      {renderStatusDot(order.status)}
                    </td>
                    <td style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                      {order.due_date}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {order.status === 'RELEASED' && (
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleReleaseOrder(order.id)}
                            title="Start production"
                          >
                            <Play size={12} style={{ color: 'var(--primary)' }} />
                            <span>Start</span>
                          </button>
                        )}

                        {order.status === 'IN_PROGRESS' && (
                          <button 
                            className="btn btn-primary btn-sm"
                            onClick={() => handleOpenExecution(order)}
                          >
                            <Play size={12} />
                            <span>Execute</span>
                          </button>
                        )}

                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDispatchSlipOrder(order)}
                          title="Print physical job traveler slip"
                        >
                          <Printer size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-dim)' }}>
                  No production orders matching filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 1. Create Order Modal */}
      {createModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Release New Production Order</h3>
              <button className="icon-btn-ghost" onClick={() => setCreateModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreateOrder}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Manufactured Product</label>
                  <select 
                    className="form-select"
                    value={newProductId}
                    onChange={e => setNewProductId(e.target.value)}
                    required
                  >
                    {finishedGoods.map(p => (
                      <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Batch Target Quantity</label>
                    <input 
                      type="number"
                      min="1"
                      className="form-input"
                      value={newTargetQty}
                      onChange={e => setNewTargetQty(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority Level</label>
                    <select 
                      className="form-select"
                      value={newPriority}
                      onChange={e => setNewPriority(e.target.value as any)}
                    >
                      <option value="NORMAL">Normal Priority</option>
                      <option value="HIGH">High Priority</option>
                      <option value="URGENT">Urgent Rush</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Heat / Batch Lot Number</label>
                    <input 
                      type="text"
                      className="form-input"
                      value={newBatchLot}
                      onChange={e => setNewBatchLot(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Target Completion Date</label>
                    <input 
                      type="date"
                      className="form-input"
                      value={newDueDate}
                      onChange={e => setNewDueDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Live BOM Material Readiness Check */}
                {(() => {
                  const prodId = newProductId || (finishedGoods[0]?.id || items[0]?.id);
                  const matchingBom = StorageService.getBOMs().find(b => b.product_item_id === prodId) || StorageService.getBOMs()[0];
                  const reqs = matchingBom ? StorageService.explodeMaterialRequirements(matchingBom.id, Number(newTargetQty) || 0) : [];
                  if (reqs.length === 0) return null;
                  const hasShortage = reqs.some(r => r.shortage_qty > 0);
                  return (
                    <div className="readiness-panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          BOM Material Readiness ({matchingBom.bom_code})
                        </span>
                        <span className={`badge ${hasShortage ? 'badge-rose' : 'badge-emerald'}`}>
                          {hasShortage ? 'Shortage Detected' : 'All Materials Available'}
                        </span>
                      </div>
                      {reqs.map(r => (
                        <div className="readiness-row" key={r.component_item_id}>
                          <span style={{ color: 'var(--text-main)' }}>{r.component_sku}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', color: r.shortage_qty > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                            Need {r.total_required_qty} {r.uom} • Yard {r.available_qty} {r.uom}
                            {r.shortage_qty > 0 ? ` (-${r.shortage_qty})` : ' ✓'}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setCreateModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Dispatch Production Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Execute WIP Modal */}
      {executionModalOpen && activeOrderToExecute && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Log Workstation Output: {activeOrderToExecute.order_number}</h3>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  Operator: {currentUser.full_name} ({currentUser.role})
                </div>
              </div>
              <button className="icon-btn-ghost" onClick={() => setExecutionModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAdvanceStep}>
              <div className="modal-body">
                {/* Active Station Banner */}
                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '12px 16px' }}>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--primary)', fontWeight: 700 }}>ACTIVE WORK CENTER</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginTop: 2 }}>
                    {activeOrderToExecute.operations.find(o => o.status === 'RUNNING')?.operation_name || 'Machining Operation'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Station: {activeOrderToExecute.operations.find(o => o.status === 'RUNNING')?.work_center_name || 'Haas ST-30Y'}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Good Units Completed (+PASS)</label>
                    <input 
                      type="number"
                      min="0"
                      className="form-input"
                      style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-emerald)' }}
                      value={completeStepQty}
                      onChange={e => setCompleteStepQty(Number(e.target.value))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Scrap Units Rejected (+SCRAP)</label>
                    <input 
                      type="number"
                      min="0"
                      className="form-input"
                      style={{ fontSize: '1.1rem', fontWeight: 700, color: scrapStepQty > 0 ? 'var(--accent-rose)' : '#fff' }}
                      value={scrapStepQty}
                      onChange={e => setScrapStepQty(Number(e.target.value))}
                    />
                  </div>
                </div>

                {scrapStepQty > 0 && (
                  <div className="form-group">
                    <label className="form-label" style={{ color: 'var(--accent-rose)' }}>
                      Defect Root Cause Classification
                    </label>
                    <select 
                      className="form-select"
                      value={defectReason}
                      onChange={e => setDefectReason(e.target.value as DefectCategory)}
                    >
                      <option value="TOOL_WEAR">TOOL_WEAR (Carbide fracture / insert chipped)</option>
                      <option value="DIMENSION_OUT_OF_SPEC">DIMENSION_OUT_OF_SPEC (Diameter tolerance breach)</option>
                      <option value="SURFACE_DEFECT">SURFACE_DEFECT (Roughness Ra high / chatter)</option>
                      <option value="MATERIAL_POROSITY">MATERIAL_POROSITY (Raw bar inclusion flaw)</option>
                      <option value="OPERATOR_ERROR">OPERATOR_ERROR (Setup datum misalignment)</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setExecutionModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Confirm Workstation Output</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Printable Traveler Slip Modal */}
      {dispatchSlipOrder && (
        <div className="modal-overlay">
          <div className="traveler-slip-card">
            <div className="modal-header">
              <div>
                <h3 className="modal-title">
                  SHOP-FLOOR JOB TRAVELER DISPATCH SLIP
                </h3>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  Document: {dispatchSlipOrder.order_number} • Heat Batch: {dispatchSlipOrder.batch_lot_number}
                </div>
              </div>
              <button 
                className="icon-btn-ghost"
                onClick={() => setDispatchSlipOrder(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: 24, gap: 16 }}>
              {/* Barcode HUD */}
              <div className="traveler-barcode-hud">
                <div className="traveler-barcode-text">
                  *{dispatchSlipOrder.order_number}*
                </div>
                <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)', fontWeight: 700, marginTop: 4 }}>
                  CODE-128 BARCODE FOR OPTICAL TRAVELER SCANNER
                </div>
              </div>

              {/* Specs Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.8125rem' }}>
                <div><span style={{ color: 'var(--text-dim)' }}>Part:</span> <strong>{items.find(i => i.id === dispatchSlipOrder.product_item_id)?.name}</strong></div>
                <div><span style={{ color: 'var(--text-dim)' }}>SKU:</span> <span className="sku-tag">{items.find(i => i.id === dispatchSlipOrder.product_item_id)?.sku}</span></div>
                <div><span style={{ color: 'var(--text-dim)' }}>Target Batch:</span> <strong>{dispatchSlipOrder.target_quantity} pcs</strong></div>
                <div><span style={{ color: 'var(--text-dim)' }}>Due Date:</span> <strong>{dispatchSlipOrder.due_date}</strong></div>
              </div>

              {/* Station Track */}
              <table className="mfgos-table" style={{ marginTop: 10 }}>
                <thead>
                  <tr>
                    <th>Seq</th>
                    <th>Operation</th>
                    <th>Work Center</th>
                    <th>Sign-off Stamp</th>
                  </tr>
                </thead>
                <tbody>
                  {dispatchSlipOrder.operations.map(op => (
                    <tr key={op.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>0{op.sequence_order}</td>
                      <td style={{ fontWeight: 600 }}>{op.operation_name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{op.work_center_name}</td>
                      <td style={{ color: 'var(--text-dim)' }}>[ ____________________ ]</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDispatchSlipOrder(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => window.print()}>Print Physical Slip</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
