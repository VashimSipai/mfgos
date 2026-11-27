import React, { useState } from 'react';
import { 
  Boxes, 
  History, 
  PlusCircle, 
  Search, 
  ShieldAlert, 
  CheckCircle,
  FileDown,
  ArrowRightLeft,
  Sliders,
  X
} from 'lucide-react';
import { StorageService } from '../../services/storage';

interface InventoryViewProps {
  receiveModalOpen: boolean;
  issueModalOpen: boolean;
  transferModalOpen: boolean;
  adjustModalOpen: boolean;
  onCloseModals: () => void;
  onOpenReceiveModal: () => void;
  onOpenIssueModal: () => void;
  onOpenTransferModal: () => void;
  onOpenAdjustModal: () => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  receiveModalOpen,
  issueModalOpen,
  transferModalOpen,
  adjustModalOpen,
  onCloseModals,
  onOpenReceiveModal,
  onOpenIssueModal,
  onOpenTransferModal,
  onOpenAdjustModal
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'balances' | 'ledger'>('balances');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWarehouseFilter, setSelectedWarehouseFilter] = useState('ALL');
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  // Form States
  const [receiveItemId, setReceiveItemId] = useState('');
  const [receiveWhId, setReceiveWhId] = useState('');
  const [receiveQty, setReceiveQty] = useState<number>(100);
  const [receiveBatch, setReceiveBatch] = useState('HEAT-2026-X1');
  const [receiveRef, setReceiveRef] = useState('GRN-2026-901');
  const [receiveRemarks, setReceiveRemarks] = useState('Standard supplier batch delivery');

  const [issueItemId, setIssueItemId] = useState('');
  const [issueWhId, setIssueWhId] = useState('');
  const [issueQty, setIssueQty] = useState<number>(50);
  const [issueWorkOrder, setIssueWorkOrder] = useState('PO-2026-001');
  const [issueRemarks, setIssueRemarks] = useState('Material issue to shop-floor CNC line');

  const [transferItemId, setTransferItemId] = useState('');
  const [transferSourceWh, setTransferSourceWh] = useState('');
  const [transferDestWh, setTransferDestWh] = useState('');
  const [transferQty, setTransferQty] = useState<number>(25);
  const [transferRemarks, setTransferRemarks] = useState('Inter-facility buffer replenishment');

  const [adjustItemId, setAdjustItemId] = useState('');
  const [adjustWhId, setAdjustWhId] = useState('');
  const [adjustCountedQty, setAdjustCountedQty] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState('Physical cycle count discrepancy audit');

  const items = StorageService.getItems();
  const warehouses = StorageService.getWarehouses();
  const stockBalances = StorageService.getStockBalances();
  const movements = StorageService.getStockMovements();

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedbackMessage({ type, text });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const handleReceiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedItem = items.find(i => i.id === (receiveItemId || items[0].id));
      const targetWh = warehouses.find(w => w.id === (receiveWhId || warehouses[0].id));
      
      StorageService.recordStockReceipt({
        itemId: selectedItem?.id || items[0].id,
        warehouseId: targetWh?.id || warehouses[0].id,
        quantity: Number(receiveQty),
        referenceId: receiveRef,
        batchLot: receiveBatch,
        remarks: receiveRemarks
      });

      showToast('success', `Received ${receiveQty} ${selectedItem?.uom} of ${selectedItem?.sku} into ${targetWh?.name}.`);
      onCloseModals();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedItem = items.find(i => i.id === (issueItemId || items[0].id));
      const targetWh = warehouses.find(w => w.id === (issueWhId || warehouses[0].id));

      StorageService.issueMaterialToProduction({
        itemId: selectedItem?.id || items[0].id,
        warehouseId: targetWh?.id || warehouses[0].id,
        quantity: Number(issueQty),
        workOrderNumber: issueWorkOrder,
        remarks: issueRemarks
      });

      showToast('success', `Issued ${issueQty} ${selectedItem?.uom} to ${issueWorkOrder}.`);
      onCloseModals();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedItem = items.find(i => i.id === (transferItemId || items[0].id));
      const srcWh = warehouses.find(w => w.id === (transferSourceWh || warehouses[0].id));
      const dstWh = warehouses.find(w => w.id === (transferDestWh || warehouses[1]?.id || warehouses[0].id));

      StorageService.executeStockTransfer({
        itemId: selectedItem?.id || items[0].id,
        sourceWarehouseId: srcWh?.id || warehouses[0].id,
        destWarehouseId: dstWh?.id || warehouses[1].id,
        quantity: Number(transferQty),
        remarks: transferRemarks
      });

      showToast('success', `Transferred ${transferQty} ${selectedItem?.uom} from ${srcWh?.code} to ${dstWh?.code}.`);
      onCloseModals();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedItem = items.find(i => i.id === (adjustItemId || items[0].id));
      const targetWh = warehouses.find(w => w.id === (adjustWhId || warehouses[0].id));

      StorageService.executeStockAdjustment({
        itemId: selectedItem?.id || items[0].id,
        warehouseId: targetWh?.id || warehouses[0].id,
        countedQuantity: Number(adjustCountedQty),
        reason: adjustReason
      });

      showToast('success', `Adjusted balance of ${selectedItem?.sku} in ${targetWh?.code} to ${adjustCountedQty}.`);
      onCloseModals();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const filteredBalances = stockBalances.filter(stock => {
    const item = items.find(i => i.id === stock.item_id);
    const matchesWarehouse = selectedWarehouseFilter === 'ALL' || stock.warehouse_id === selectedWarehouseFilter;
    const matchesSearch = (item?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item?.sku || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesWarehouse && matchesSearch;
  });

  const filteredMovements = movements.filter(m => {
    const item = items.find(i => i.id === m.item_id);
    const matchesSearch = (item?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item?.sku || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (m.reference_id || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div>
      {/* Toast Alert */}
      {feedbackMessage && (
        <div 
          className={`toast-banner ${feedbackMessage.type === 'success' ? 'toast-banner-success' : 'toast-banner-error'}`}
          style={{
            position: 'fixed',
            top: 20,
            right: 24,
            zIndex: 1000,
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          {feedbackMessage.type === 'success' ? <CheckCircle size={16} /> : <ShieldAlert size={16} />}
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Inventory & Stock Ledger</h1>
          <p className="page-subtitle">
            Perpetual inventory management with immutable double-entry movement logs and non-negative stock guards.
          </p>
        </div>

        {/* Primary Action Button */}
        <div className="page-actions" style={{ position: 'relative' }}>
          <button 
            className="btn btn-primary"
            onClick={() => setActionMenuOpen(!actionMenuOpen)}
          >
            <PlusCircle size={15} />
            <span>New Transaction</span>
          </button>

          {actionMenuOpen && (
            <div className="dropdown-menu">
              <button
                className="dropdown-item"
                onClick={() => { setActionMenuOpen(false); onOpenReceiveModal(); }}
              >
                <PlusCircle size={14} style={{ color: 'var(--accent-emerald)' }} />
                <span>Receive Inward Stock</span>
              </button>
              <button
                className="dropdown-item"
                onClick={() => { setActionMenuOpen(false); onOpenIssueModal(); }}
              >
                <FileDown size={14} style={{ color: 'var(--primary)' }} />
                <span>Issue to Production</span>
              </button>
              <button
                className="dropdown-item"
                onClick={() => { setActionMenuOpen(false); onOpenTransferModal(); }}
              >
                <ArrowRightLeft size={14} style={{ color: 'var(--accent-purple)' }} />
                <span>Warehouse Transfer</span>
              </button>
              <button
                className="dropdown-item"
                onClick={() => { setActionMenuOpen(false); onOpenAdjustModal(); }}
              >
                <Sliders size={14} style={{ color: 'var(--accent-amber)' }} />
                <span>Physical Audit Adjustment</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Control Strip: Segmented Tabs + Filter Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 18, flexWrap: 'wrap' }}>
        <div className="segmented-control">
          <button
            className={`segmented-btn ${activeSubTab === 'balances' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('balances')}
          >
            <Boxes size={14} />
            <span>Warehouse Balances ({filteredBalances.length})</span>
          </button>
          <button
            className={`segmented-btn ${activeSubTab === 'ledger' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('ledger')}
          >
            <History size={14} />
            <span>Audit Movement Ledger ({filteredMovements.length})</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', width: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
            <input 
              type="text"
              placeholder="Search by SKU or name..."
              className="form-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 30, paddingRight: 10 }}
            />
          </div>

          {activeSubTab === 'balances' && (
            <select
              className="form-select"
              style={{ width: 170 }}
              value={selectedWarehouseFilter}
              onChange={e => setSelectedWarehouseFilter(e.target.value)}
            >
              <option value="ALL">All Warehouses</option>
              {warehouses.map(w => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table Panel */}
      {activeSubTab === 'balances' ? (
        <div className="table-wrapper">
          <table className="mfgos-table">
            <thead>
              <tr>
                <th>Item SKU & Title</th>
                <th>Warehouse</th>
                <th>On-Hand Stock</th>
                <th>Allocated (WIP)</th>
                <th>Available</th>
                <th>Safety Buffer</th>
                <th>Inventory Health</th>
              </tr>
            </thead>
            <tbody>
              {filteredBalances.length > 0 ? (
                filteredBalances.map(stock => {
                  const itm = items.find(i => i.id === stock.item_id);
                  const wh = warehouses.find(w => w.id === stock.warehouse_id);
                  const isLow = itm && stock.current_quantity <= itm.safety_stock;
                  const available = stock.current_quantity - stock.allocated_quantity;

                  return (
                    <tr key={stock.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{itm?.name}</div>
                        <span className="sku-tag" style={{ marginTop: 2 }}>{itm?.sku}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {wh?.name}
                      </td>
                      <td>
                        <strong style={{ fontSize: '0.9rem', color: isLow ? 'var(--accent-amber)' : '#fff', fontFamily: 'var(--font-mono)' }}>
                          {stock.current_quantity}
                        </strong>{' '}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{itm?.uom}</span>
                      </td>
                      <td style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                        {stock.allocated_quantity} {itm?.uom}
                      </td>
                      <td>
                        <strong style={{ color: available > 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)', fontFamily: 'var(--font-mono)' }}>
                          {available}
                        </strong>{' '}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{itm?.uom}</span>
                      </td>
                      <td style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                        {itm?.safety_stock} {itm?.uom}
                      </td>
                      <td>
                        <div className="status-pill">
                          <span className={`status-dot ${isLow ? 'status-dot-amber' : 'status-dot-emerald'}`} />
                          <span style={{ color: isLow ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                            {isLow ? 'Low Stock Warning' : 'Healthy Buffer'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-dim)' }}>
                    No matching inventory records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="mfgos-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Item SKU</th>
                <th>Quantity</th>
                <th>Warehouse</th>
                <th>Batch / Lot</th>
                <th>Reference</th>
                <th>Operator</th>
              </tr>
            </thead>
            <tbody>
              {filteredMovements.length > 0 ? (
                filteredMovements.map(m => {
                  const itm = items.find(i => i.id === m.item_id);
                  const wh = warehouses.find(w => w.id === m.warehouse_id);
                  const isIn = m.quantity > 0;

                  return (
                    <tr key={m.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
                        {new Date(m.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td>
                        <span className="sku-tag" style={{ textTransform: 'uppercase' }}>
                          {m.movement_type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: '#fff' }}>
                        {itm?.sku}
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
                        {wh?.code}
                      </td>
                      <td style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                        {m.batch_lot_number || '—'}
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {m.reference_id || '—'}
                      </td>
                      <td style={{ color: 'var(--text-dim)' }}>
                        {m.created_by_name || 'System Operator'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-dim)' }}>
                    No stock movement audit records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 1. Receive Modal */}
      {receiveModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Receive Inward Goods</h3>
              <button className="icon-btn-ghost" onClick={onCloseModals}><X size={16} /></button>
            </div>
            <form onSubmit={handleReceiveSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Item / Material</label>
                  <select 
                    className="form-select"
                    value={receiveItemId}
                    onChange={e => setReceiveItemId(e.target.value)}
                    required
                  >
                    {items.map(i => (
                      <option key={i.id} value={i.id}>{i.sku} — {i.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Target Warehouse</label>
                    <select 
                      className="form-select"
                      value={receiveWhId}
                      onChange={e => setReceiveWhId(e.target.value)}
                      required
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Quantity</label>
                    <input 
                      type="number"
                      min="1"
                      className="form-input"
                      value={receiveQty}
                      onChange={e => setReceiveQty(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Batch / Heat Lot #</label>
                    <input 
                      type="text"
                      className="form-input"
                      value={receiveBatch}
                      onChange={e => setReceiveBatch(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Reference (GRN #)</label>
                    <input 
                      type="text"
                      className="form-input"
                      value={receiveRef}
                      onChange={e => setReceiveRef(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery Remarks</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={receiveRemarks}
                    onChange={e => setReceiveRemarks(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCloseModals}>Cancel</button>
                <button type="submit" className="btn btn-primary">Confirm Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Issue Modal */}
      {issueModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Issue Material to Shop-Floor</h3>
              <button className="icon-btn-ghost" onClick={onCloseModals}><X size={16} /></button>
            </div>
            <form onSubmit={handleIssueSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Material</label>
                  <select 
                    className="form-select"
                    value={issueItemId}
                    onChange={e => setIssueItemId(e.target.value)}
                    required
                  >
                    {items.map(i => (
                      <option key={i.id} value={i.id}>{i.sku} — {i.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Source Warehouse</label>
                    <select 
                      className="form-select"
                      value={issueWhId}
                      onChange={e => setIssueWhId(e.target.value)}
                      required
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Issue Quantity</label>
                    <input 
                      type="number"
                      min="1"
                      className="form-input"
                      value={issueQty}
                      onChange={e => setIssueQty(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Target Work Order #</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={issueWorkOrder}
                    onChange={e => setIssueWorkOrder(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Remarks</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={issueRemarks}
                    onChange={e => setIssueRemarks(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCloseModals}>Cancel</button>
                <button type="submit" className="btn btn-primary">Authorize Issue</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Transfer Modal */}
      {transferModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Inter-Warehouse Transfer</h3>
              <button className="icon-btn-ghost" onClick={onCloseModals}><X size={16} /></button>
            </div>
            <form onSubmit={handleTransferSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Item</label>
                  <select 
                    className="form-select"
                    value={transferItemId}
                    onChange={e => setTransferItemId(e.target.value)}
                    required
                  >
                    {items.map(i => (
                      <option key={i.id} value={i.id}>{i.sku} — {i.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">From Warehouse</label>
                    <select 
                      className="form-select"
                      value={transferSourceWh}
                      onChange={e => setTransferSourceWh(e.target.value)}
                      required
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">To Warehouse</label>
                    <select 
                      className="form-select"
                      value={transferDestWh}
                      onChange={e => setTransferDestWh(e.target.value)}
                      required
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Transfer Quantity</label>
                  <input 
                    type="number"
                    min="1"
                    className="form-input"
                    value={transferQty}
                    onChange={e => setTransferQty(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Transfer Remarks</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={transferRemarks}
                    onChange={e => setTransferRemarks(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCloseModals}>Cancel</button>
                <button type="submit" className="btn btn-primary">Execute Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Adjust Modal */}
      {adjustModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Physical Cycle Count Audit</h3>
              <button className="icon-btn-ghost" onClick={onCloseModals}><X size={16} /></button>
            </div>
            <form onSubmit={handleAdjustSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Target Item</label>
                  <select 
                    className="form-select"
                    value={adjustItemId}
                    onChange={e => setAdjustItemId(e.target.value)}
                    required
                  >
                    {items.map(i => (
                      <option key={i.id} value={i.id}>{i.sku} — {i.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Warehouse</label>
                    <select 
                      className="form-select"
                      value={adjustWhId}
                      onChange={e => setAdjustWhId(e.target.value)}
                      required
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Counted Physical Quantity</label>
                    <input 
                      type="number"
                      min="0"
                      className="form-input"
                      value={adjustCountedQty}
                      onChange={e => setAdjustCountedQty(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Audit Discrepancy Reason</label>
                  <input 
                    type="text"
                    className="form-input"
                    value={adjustReason}
                    onChange={e => setAdjustReason(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCloseModals}>Cancel</button>
                <button type="submit" className="btn btn-primary">Post Adjustment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
