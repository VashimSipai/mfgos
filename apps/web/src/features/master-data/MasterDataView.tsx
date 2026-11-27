import React, { useState } from 'react';
import { 
  Package, 
  Building, 
  Wrench, 
  Truck, 
  Plus, 
  Search,
  X
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { ItemType } from '../../types';

export const MasterDataView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'items' | 'warehouses' | 'workcenters' | 'partners' | 'operations'>('items');
  const [searchQuery, setSearchQuery] = useState('');
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);

  // Add Item Form
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<ItemType>('RAW_MATERIAL');
  const [newUom, setNewUom] = useState('pcs');
  const [newSafetyStock, setNewSafetyStock] = useState<number>(50);
  const [newCost, setNewCost] = useState<number>(10.0);

  const items = StorageService.getItems();
  const warehouses = StorageService.getWarehouses();
  const workCenters = StorageService.getWorkCenters();
  const suppliers = StorageService.getSuppliers();
  const customers = StorageService.getCustomers();
  const operations = StorageService.getOperations();

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSku || !newName) return;

    StorageService.addItem({
      sku: newSku.toUpperCase(),
      name: newName,
      description: newDesc,
      item_type: newType,
      uom: newUom,
      category: newType === 'FINISHED_GOOD' ? 'Finished Products' : 'Raw Materials',
      safety_stock: Number(newSafetyStock),
      reorder_point: Number(newSafetyStock) * 1.5,
      standard_cost: Number(newCost),
      lead_time_days: 3,
      is_active: true
    });

    setNewSku('');
    setNewName('');
    setNewDesc('');
    setAddItemModalOpen(false);
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Master Data Management (MDM)</h1>
          <p className="page-subtitle">
            Centralized engineering registry for products, raw materials, facilities, machine centers, and standard operations.
          </p>
        </div>

        {activeSubTab === 'items' && (
          <button className="btn btn-primary btn-sm" onClick={() => setAddItemModalOpen(true)}>
            <Plus size={14} />
            <span>Add Item</span>
          </button>
        )}
      </div>

      {/* Segmented Control & Search */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 18, flexWrap: 'wrap' }}>
        <div className="segmented-control">
          <button 
            className={`segmented-btn ${activeSubTab === 'items' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('items')}
          >
            <Package size={14} />
            <span>Items & SKUs ({items.length})</span>
          </button>

          <button 
            className={`segmented-btn ${activeSubTab === 'warehouses' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('warehouses')}
          >
            <Building size={14} />
            <span>Warehouses ({warehouses.length})</span>
          </button>

          <button 
            className={`segmented-btn ${activeSubTab === 'workcenters' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('workcenters')}
          >
            <Wrench size={14} />
            <span>Work Centers ({workCenters.length})</span>
          </button>

          <button 
            className={`segmented-btn ${activeSubTab === 'partners' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('partners')}
          >
            <Truck size={14} />
            <span>Partners ({suppliers.length + customers.length})</span>
          </button>

          <button 
            className={`segmented-btn ${activeSubTab === 'operations' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('operations')}
          >
            <span>Operations ({operations.length})</span>
          </button>
        </div>

        {activeSubTab === 'items' && (
          <div style={{ position: 'relative', width: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
            <input 
              type="text"
              placeholder="Search items..."
              className="form-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 30 }}
            />
          </div>
        )}
      </div>

      {/* Tab: Items */}
      {activeSubTab === 'items' && (
        <div className="table-wrapper">
          <table className="mfgos-table">
            <thead>
              <tr>
                <th>Item SKU & Title</th>
                <th>Classification</th>
                <th>Unit of Measure</th>
                <th>Standard Cost</th>
                <th>Safety Buffer</th>
                <th>Reorder Threshold</th>
                <th>Active Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(item => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: '#fff' }}>{item.name}</div>
                    <span className="sku-tag" style={{ marginTop: 2 }}>{item.sku}</span>
                  </td>
                  <td>
                    <span className="badge badge-cyan">{item.item_type}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {item.uom}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                    ${item.standard_cost.toFixed(2)}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {item.safety_stock} {item.uom}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
                    {item.reorder_point} {item.uom}
                  </td>
                  <td>
                    <div className="status-pill">
                      <span className="status-dot status-dot-emerald" />
                      <span>Active</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Warehouses */}
      {activeSubTab === 'warehouses' && (
        <div className="table-wrapper">
          <table className="mfgos-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Facility Name</th>
                <th>Facility Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {warehouses.map(wh => (
                <tr key={wh.id}>
                  <td><span className="sku-tag">{wh.code}</span></td>
                  <td><strong style={{ color: '#fff' }}>{wh.name}</strong></td>
                  <td>
                    <span className="badge badge-purple">
                      {wh.is_production_floor ? 'Shop Floor Buffer' : 'Central Warehouse Yard'}
                    </span>
                  </td>
                  <td>
                    <div className="status-pill">
                      <span className="status-dot status-dot-emerald" />
                      <span>{wh.is_active ? 'Operational' : 'Inactive'}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Work Centers */}
      {activeSubTab === 'workcenters' && (
        <div className="table-wrapper">
          <table className="mfgos-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Work Center Machinery</th>
                <th>Hourly Cost Rate</th>
                <th>Capacity Hours/Day</th>
                <th>Machine Status</th>
              </tr>
            </thead>
            <tbody>
              {workCenters.map(wc => (
                <tr key={wc.id}>
                  <td><span className="sku-tag">{wc.code}</span></td>
                  <td><strong style={{ color: '#fff' }}>{wc.name}</strong></td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                    ${wc.hourly_cost.toFixed(2)}/hr
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{wc.capacity_hours_per_day} Hours/day</td>
                  <td>
                    <div className="status-pill">
                      <span className="status-dot status-dot-emerald" />
                      <span>Online Ready</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Partners */}
      {activeSubTab === 'partners' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
          <div className="table-wrapper">
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', fontWeight: 700, fontSize: '0.8125rem', color: '#fff' }}>
              Qualified Material Suppliers
            </div>
            <table className="mfgos-table">
              <thead>
                <tr><th>Code</th><th>Supplier Entity</th><th>Lead Time</th></tr>
              </thead>
              <tbody>
                {suppliers.map(s => (
                  <tr key={s.id}>
                    <td><span className="sku-tag">{s.code}</span></td>
                    <td><strong style={{ color: '#fff' }}>{s.name}</strong></td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{s.lead_time_days} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="table-wrapper">
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', fontWeight: 700, fontSize: '0.8125rem', color: '#fff' }}>
              Enterprise Customers
            </div>
            <table className="mfgos-table">
              <thead>
                <tr><th>Code</th><th>Customer Account</th><th>Shipping Destination</th></tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id}>
                    <td><span className="sku-tag">{c.code}</span></td>
                    <td><strong style={{ color: '#fff' }}>{c.name}</strong></td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{c.shipping_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Operations */}
      {activeSubTab === 'operations' && (
        <div className="table-wrapper">
          <table className="mfgos-table">
            <thead>
              <tr>
                <th>Operation Code</th>
                <th>Standard Operation Title</th>
                <th>Description</th>
                <th>Standard Cycle Time</th>
              </tr>
            </thead>
            <tbody>
              {operations.map(op => (
                <tr key={op.id}>
                  <td><span className="sku-tag">{op.code}</span></td>
                  <td><strong style={{ color: '#fff' }}>{op.name}</strong></td>
                  <td style={{ color: 'var(--text-muted)' }}>{op.description}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>{op.standard_cycle_time_mins} Mins</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Item Modal */}
      {addItemModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Register Master Catalog Item</h3>
              <button className="icon-btn-ghost" onClick={() => setAddItemModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAddItem}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Item SKU</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. RM-ALUM-6061" 
                      value={newSku} 
                      onChange={e => setNewSku(e.target.value)} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Item Type</label>
                    <select 
                      className="form-select" 
                      value={newType} 
                      onChange={e => setNewType(e.target.value as ItemType)}
                    >
                      <option value="RAW_MATERIAL">Raw Material</option>
                      <option value="FINISHED_GOOD">Finished Good</option>
                      <option value="WIP_ASSEMBLY">WIP Sub-Assembly</option>
                      <option value="CONSUMABLE">Consumable Tooling</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Part / Item Name</label>
                  <input 
                    type="text" 
                    required 
                    className="form-input" 
                    placeholder="e.g. 6061-T6 Aluminum Billet (80mm)" 
                    value={newName} 
                    onChange={e => setNewName(e.target.value)} 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Detailed Description</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Aerospace grade extruded bar" 
                    value={newDesc} 
                    onChange={e => setNewDesc(e.target.value)} 
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Unit (UOM)</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      value={newUom} 
                      onChange={e => setNewUom(e.target.value)} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Std Cost ($)</label>
                    <input 
                      type="number" 
                      step="any" 
                      min="0" 
                      className="form-input" 
                      value={newCost} 
                      onChange={e => setNewCost(Number(e.target.value))} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Safety Buffer</label>
                    <input 
                      type="number" 
                      min="0" 
                      className="form-input" 
                      value={newSafetyStock} 
                      onChange={e => setNewSafetyStock(Number(e.target.value))} 
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setAddItemModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save to Catalog</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
