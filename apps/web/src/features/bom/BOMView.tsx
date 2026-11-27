import React, { useState } from 'react';
import { 
  Layers, 
  Calculator, 
  Plus, 
  X
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { BillOfMaterial, BOMComponent, MaterialExplosionRequirement } from '../../types';

export const BOMView: React.FC = () => {
  const [boms, setBoms] = useState<BillOfMaterial[]>(StorageService.getBOMs());
  const [selectedBomId, setSelectedBomId] = useState<string>(boms[0]?.id || '');
  const [activeSubTab, setActiveSubTab] = useState<'hierarchy' | 'explosion'>('hierarchy');

  // Explosion Calculator State
  const [explosionBatchQty, setExplosionBatchQty] = useState<number>(100);
  const [explosionResults, setExplosionResults] = useState<MaterialExplosionRequirement[]>(
    StorageService.explodeMaterialRequirements(selectedBomId || boms[0]?.id || '', 100)
  );

  // Add Component Modal State
  const [addComponentModalOpen, setAddComponentModalOpen] = useState(false);
  const [newCompItemId, setNewCompItemId] = useState('');
  const [newCompQty, setNewCompQty] = useState<number>(1.0);
  const [newCompScrap, setNewCompScrap] = useState<number>(2.0);
  const [newCompRemarks, setNewCompRemarks] = useState('');

  const items = StorageService.getItems();
  const rawMaterials = items.filter(i => i.item_type === 'RAW_MATERIAL' || i.item_type === 'CONSUMABLE');
  const activeBom = boms.find(b => b.id === selectedBomId) || boms[0];
  const finishedProduct = items.find(i => i.id === activeBom?.product_item_id);

  // Rolled-up Unit Cost
  const unitRolledUpCost = (activeBom?.components || []).reduce((acc, curr) => {
    const item = items.find(i => i.id === curr.component_item_id);
    const scrapFactor = 1 + (curr.scrap_percentage / 100);
    return acc + (curr.quantity_per_unit * (item?.standard_cost || 0) * scrapFactor);
  }, 0);

  const handleBomChange = (bomId: string) => {
    setSelectedBomId(bomId);
    setExplosionResults(StorageService.explodeMaterialRequirements(bomId, explosionBatchQty));
  };

  const handleCalculateExplosion = () => {
    const results = StorageService.explodeMaterialRequirements(activeBom.id, Number(explosionBatchQty));
    setExplosionResults(results);
  };

  const handleAddComponent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompItemId && rawMaterials.length === 0) return;

    const targetItemId = newCompItemId || rawMaterials[0].id;
    const newComponent: BOMComponent = {
      id: `bom-c-${Date.now()}`,
      bom_id: activeBom.id,
      component_item_id: targetItemId,
      quantity_per_unit: Number(newCompQty),
      scrap_percentage: Number(newCompScrap),
      remarks: newCompRemarks || 'Standard assembly component'
    };

    const updatedBoms = boms.map(b => {
      if (b.id === activeBom.id) {
        return {
          ...b,
          components: [...b.components, newComponent]
        };
      }
      return b;
    });

    setBoms(updatedBoms);
    const updatedActiveBom = updatedBoms.find(b => b.id === activeBom.id);
    if (updatedActiveBom) {
      StorageService.saveBOM(updatedActiveBom);
      setExplosionResults(StorageService.explodeMaterialRequirements(activeBom.id, explosionBatchQty));
    }

    setNewCompRemarks('');
    setAddComponentModalOpen(false);
  };

  const totalExplosionCost = explosionResults.reduce((acc, curr) => acc + curr.total_estimated_cost, 0);
  const shortageCount = explosionResults.filter(r => r.shortage_qty > 0).length;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Bill of Materials (BOM) & Explosion</h1>
          <p className="page-subtitle">
            Component recipe hierarchy, engineering scrap factors, and automated gross material requirement calculations.
          </p>
        </div>

        {/* Product BOM Selector */}
        <div className="page-actions">
          <div className="context-selector-group">
            <Layers size={15} style={{ color: 'var(--primary)' }} />
            <select 
              className="context-selector"
              value={selectedBomId}
              onChange={e => handleBomChange(e.target.value)}
            >
              {boms.map(b => (
                <option key={b.id} value={b.id}>
                  {b.bom_code} (v{b.version})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Control Strip: Segmented Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div className="segmented-control">
          <button
            className={`segmented-btn ${activeSubTab === 'hierarchy' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('hierarchy')}
          >
            <Layers size={14} />
            <span>Recipe & Components ({(activeBom?.components || []).length})</span>
          </button>
          <button
            className={`segmented-btn ${activeSubTab === 'explosion' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('explosion')}
          >
            <Calculator size={14} />
            <span>Batch Material Explosion Engine</span>
          </button>
        </div>

        {activeSubTab === 'hierarchy' && (
          <button 
            className="btn btn-primary btn-sm"
            onClick={() => setAddComponentModalOpen(true)}
          >
            <Plus size={14} />
            <span>Add Component</span>
          </button>
        )}
      </div>

      {/* Tab 1: Component Recipe & Hierarchy */}
      {activeSubTab === 'hierarchy' && (
        <div>
          {/* Summary Strip */}
          <div className="card" style={{ marginBottom: 18, padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600 }}>FINISHED PRODUCT RECIPE</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginTop: 2 }}>
                  {finishedProduct?.name} <span className="sku-tag" style={{ marginLeft: 6 }}>{finishedProduct?.sku}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 24 }}>
                <div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>REVISION</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                    v{activeBom?.version} (Active)
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>ROLLED-UP UNIT COST</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
                    ${unitRolledUpCost.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Component Table */}
          <div className="table-wrapper">
            <table className="mfgos-table">
              <thead>
                <tr>
                  <th>Component Material</th>
                  <th>Quantity Per Unit</th>
                  <th>Scrap Factor</th>
                  <th>Effective Gross Qty</th>
                  <th>Unit Standard Cost</th>
                  <th>Extended Cost</th>
                  <th>Engineering Notes</th>
                </tr>
              </thead>
              <tbody>
                {(activeBom?.components || []).map((comp) => {
                  const itm = items.find(i => i.id === comp.component_item_id);
                  const effectiveQty = comp.quantity_per_unit * (1 + comp.scrap_percentage / 100);
                  const lineCost = effectiveQty * (itm?.standard_cost || 0);

                  return (
                    <tr key={comp.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{itm?.name}</div>
                        <span className="sku-tag" style={{ marginTop: 2 }}>{itm?.sku}</span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>
                        {comp.quantity_per_unit} {itm?.uom}
                      </td>
                      <td style={{ color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)' }}>
                        +{comp.scrap_percentage}%
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#fff' }}>
                        {effectiveQty.toFixed(3)} {itm?.uom}
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        ${(itm?.standard_cost || 0).toFixed(2)}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                        ${lineCost.toFixed(2)}
                      </td>
                      <td style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                        {comp.remarks}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Batch Material Explosion Engine */}
      {activeSubTab === 'explosion' && (
        <div>
          {/* Explosion Setup Bar */}
          <div className="card" style={{ marginBottom: 18, padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600 }}>TARGET PRODUCTION BATCH SIZE</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                    <input 
                      type="number"
                      min="1"
                      className="form-input"
                      style={{ width: 130, fontWeight: 700, fontSize: '0.95rem' }}
                      value={explosionBatchQty}
                      onChange={e => setExplosionBatchQty(Number(e.target.value))}
                    />
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{finishedProduct?.uom}</span>
                    <button className="btn btn-primary btn-sm" onClick={handleCalculateExplosion}>
                      Recalculate Explosion
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 24 }}>
                <div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>SHORTAGE RISKS</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: shortageCount > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                    {shortageCount > 0 ? `${shortageCount} Critical Shortages` : 'All Materials Available'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>TOTAL BATCH MATERIAL COST</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
                    ${totalExplosionCost.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Exploded Requirements Table */}
          <div className="table-wrapper">
            <table className="mfgos-table">
              <thead>
                <tr>
                  <th>Component Material</th>
                  <th>Unit Factor</th>
                  <th>Gross Needed (with scrap)</th>
                  <th>Current Stock</th>
                  <th>Shortage Qty</th>
                  <th>Material Status</th>
                  <th>Estimated Line Cost</th>
                </tr>
              </thead>
              <tbody>
                {explosionResults.map((req) => {
                  const hasShortage = req.shortage_qty > 0;

                  return (
                    <tr key={req.component_item_id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{req.component_name}</div>
                        <span className="sku-tag" style={{ marginTop: 2 }}>{req.component_sku}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {req.unit_qty} {req.uom}
                      </td>
                      <td>
                        <strong style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>
                          {req.total_required_qty.toFixed(1)} {req.uom}
                        </strong>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                        {req.available_qty} {req.uom}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: hasShortage ? 'var(--accent-rose)' : 'var(--text-dim)', fontWeight: hasShortage ? 700 : 400 }}>
                        {hasShortage ? `-${req.shortage_qty.toFixed(1)} ${req.uom}` : '0.0'}
                      </td>
                      <td>
                        <div className="status-pill">
                          <span className={`status-dot ${hasShortage ? 'status-dot-rose' : 'status-dot-emerald'}`} />
                          <span style={{ color: hasShortage ? 'var(--accent-rose)' : 'var(--accent-emerald)', fontWeight: 600 }}>
                            {hasShortage ? 'Stockout Alert' : 'Available in Yard'}
                          </span>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                        ${req.total_estimated_cost.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Component Modal */}
      {addComponentModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add Component to {activeBom?.bom_code}</h3>
              <button className="icon-btn-ghost" onClick={() => setAddComponentModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAddComponent}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Raw Material or Assembly</label>
                  <select 
                    className="form-select"
                    value={newCompItemId}
                    onChange={e => setNewCompItemId(e.target.value)}
                    required
                  >
                    {rawMaterials.map(i => (
                      <option key={i.id} value={i.id}>{i.sku} — {i.name} (${i.standard_cost}/{i.uom})</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Quantity per Unit</label>
                    <input 
                      type="number"
                      step="any"
                      min="0.001"
                      className="form-input"
                      value={newCompQty}
                      onChange={e => setNewCompQty(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Scrap Allowance Factor (%)</label>
                    <input 
                      type="number"
                      step="any"
                      min="0"
                      max="100"
                      className="form-input"
                      value={newCompScrap}
                      onChange={e => setNewCompScrap(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Engineering Specifications / Notes</label>
                  <input 
                    type="text"
                    className="form-input"
                    placeholder="e.g. Turn to 120mm OD with 0.8 Ra finish"
                    value={newCompRemarks}
                    onChange={e => setNewCompRemarks(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setAddComponentModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save to BOM Recipe</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
