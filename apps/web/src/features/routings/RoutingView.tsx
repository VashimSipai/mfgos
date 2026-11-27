import React, { useState } from 'react';
import { 
  GitCommit, 
  Wrench, 
  Plus, 
  X,
  ArrowRight
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { ManufacturingRouting, RoutingOperationStep, UserRole } from '../../types';

export const RoutingView: React.FC = () => {
  const [routings, setRoutings] = useState<ManufacturingRouting[]>(StorageService.getRoutings());
  const [selectedRoutingId, setSelectedRoutingId] = useState<string>(routings[0]?.id || '');
  const [addStepModalOpen, setAddStepModalOpen] = useState(false);

  // Form states
  const [selectedOpId, setSelectedOpId] = useState('');
  const [selectedWcId, setSelectedWcId] = useState('');
  const [setupTimeMins, setSetupTimeMins] = useState(30);
  const [cycleTimeMins, setCycleTimeMins] = useState(25);
  const [requiredRole, setRequiredRole] = useState<UserRole>('PROD_OPERATOR');
  const [instructions, setInstructions] = useState('');

  const items = StorageService.getItems();
  const operations = StorageService.getOperations();
  const workCenters = StorageService.getWorkCenters();
  const activeRouting = routings.find(r => r.id === selectedRoutingId) || routings[0];
  const finishedProduct = items.find(i => i.id === activeRouting?.product_item_id);

  // Calculate Cumulative Times & Costs
  const totalSetupMins = (activeRouting?.steps || []).reduce((acc, curr) => acc + curr.setup_time_mins, 0);
  const totalCycleMins = (activeRouting?.steps || []).reduce((acc, curr) => acc + curr.cycle_time_mins, 0);

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpId && operations.length === 0) return;

    const opId = selectedOpId || operations[0].id;
    const wcId = selectedWcId || workCenters[0].id;

    const newStep: RoutingOperationStep = {
      id: `rts-${Date.now()}`,
      routing_id: activeRouting.id,
      sequence_order: (activeRouting?.steps.length || 0) + 1,
      operation_id: opId,
      work_center_id: wcId,
      setup_time_mins: Number(setupTimeMins),
      cycle_time_mins: Number(cycleTimeMins),
      required_role: requiredRole,
      instructions: instructions || 'Standard operating procedure execution'
    };

    const updatedRoutings = routings.map(r => {
      if (r.id === activeRouting.id) {
        return {
          ...r,
          steps: [...r.steps, newStep]
        };
      }
      return r;
    });

    setRoutings(updatedRoutings);
    const updatedActive = updatedRoutings.find(r => r.id === activeRouting.id);
    if (updatedActive) StorageService.saveRouting(updatedActive);

    setInstructions('');
    setAddStepModalOpen(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Manufacturing Routings & Capacity</h1>
          <p className="page-subtitle">
            Sequential production operations, setup vs. cycle time allocations, and machine center capacity scheduling.
          </p>
        </div>

        {/* Controls */}
        <div className="page-actions">
          <div className="context-selector-group">
            <GitCommit size={15} style={{ color: 'var(--primary)' }} />
            <select 
              className="context-selector"
              value={selectedRoutingId}
              onChange={e => setSelectedRoutingId(e.target.value)}
            >
              {routings.map(r => {
                const prod = items.find(i => i.id === r.product_item_id);
                return (
                  <option key={r.id} value={r.id}>
                    {r.code} • {prod?.sku || 'Item'} (v{r.version})
                  </option>
                );
              })}
            </select>
          </div>

          <button className="btn btn-primary btn-sm" onClick={() => setAddStepModalOpen(true)}>
            <Plus size={14} />
            <span>Add Step</span>
          </button>
        </div>
      </div>

      {/* Routing Summary Banner */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600 }}>ROUTED PRODUCT</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginTop: 2 }}>
              {finishedProduct?.name} <span className="sku-tag" style={{ marginLeft: 6 }}>{finishedProduct?.sku}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 24 }}>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>TOTAL SETUP TIME</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-mono)' }}>
                {totalSetupMins} Mins
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>TOTAL CYCLE TIME</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                {totalCycleMins} Mins/pc
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>SEQUENTIAL GATES</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
                {activeRouting?.steps.length} Stations
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sequential Operation Stepper Track */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)', marginBottom: 12 }}>
          Sequential Station Pipeline
        </div>
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 6 }}>
          {activeRouting?.steps.map((st, idx) => {
            const op = operations.find(o => o.id === st.operation_id);
            const wc = workCenters.find(w => w.id === st.work_center_id);

            return (
              <React.Fragment key={st.id}>
                <div 
                  style={{ 
                    minWidth: 200, 
                    padding: 14, 
                    background: 'var(--bg-subtle)', 
                    border: '1px solid var(--border-subtle)', 
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                      STATION 0{st.sequence_order}
                    </span>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-dim)' }}>
                      {st.cycle_time_mins}m
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#fff', marginTop: 2 }}>
                    {op?.name}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                    <Wrench size={11} />
                    <span>{wc?.name}</span>
                  </div>
                </div>
                {idx < activeRouting.steps.length - 1 && (
                  <div className="step-arrow">
                    <ArrowRight size={16} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Steps Table Breakdown */}
      <div className="table-wrapper">
        <table className="mfgos-table">
          <thead>
            <tr>
              <th>Seq #</th>
              <th>Operation Name</th>
              <th>Work Center Station</th>
              <th>Setup Time</th>
              <th>Cycle Time</th>
              <th>Hourly Rate</th>
              <th>Authorized Operator Role</th>
              <th>Operating Instructions</th>
            </tr>
          </thead>
          <tbody>
            {(activeRouting?.steps || []).map(st => {
              const op = operations.find(o => o.id === st.operation_id);
              const wc = workCenters.find(w => w.id === st.work_center_id);

              return (
                <tr key={st.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                    0{st.sequence_order}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#fff' }}>{op?.name}</div>
                    <span className="sku-tag" style={{ marginTop: 2 }}>{op?.code}</span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>
                    {wc?.name} ({wc?.code})
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {st.setup_time_mins} mins
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#fff' }}>
                    {st.cycle_time_mins} mins
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-emerald)' }}>
                    ${(wc?.hourly_cost || 75.0).toFixed(2)}/hr
                  </td>
                  <td>
                    <span className="badge badge-cyan">{st.required_role}</span>
                  </td>
                  <td style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                    {st.instructions}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Step Modal */}
      {addStepModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Configure Additional Routing Step</h3>
              <button className="icon-btn-ghost" onClick={() => setAddStepModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAddStep}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Standard Operation</label>
                    <select 
                      className="form-select"
                      value={selectedOpId}
                      onChange={e => setSelectedOpId(e.target.value)}
                      required
                    >
                      {operations.map(o => (
                        <option key={o.id} value={o.id}>{o.code} — {o.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assigned Work Center</label>
                    <select 
                      className="form-select"
                      value={selectedWcId}
                      onChange={e => setSelectedWcId(e.target.value)}
                      required
                    >
                      {workCenters.map(w => (
                        <option key={w.id} value={w.id}>{w.code} — {w.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Setup Time (Minutes)</label>
                    <input 
                      type="number"
                      min="0"
                      className="form-input"
                      value={setupTimeMins}
                      onChange={e => setSetupTimeMins(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cycle Time per Piece (Minutes)</label>
                    <input 
                      type="number"
                      min="1"
                      className="form-input"
                      value={cycleTimeMins}
                      onChange={e => setCycleTimeMins(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Required Certification Role</label>
                  <select 
                    className="form-select"
                    value={requiredRole}
                    onChange={e => setRequiredRole(e.target.value as UserRole)}
                  >
                    <option value="PROD_OPERATOR">Production Operator</option>
                    <option value="QC_INSPECTOR">Quality Inspector</option>
                    <option value="PROD_MGR">Production Manager</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Standard Operating Procedure Instructions</label>
                  <textarea 
                    rows={3}
                    className="form-textarea"
                    placeholder="e.g. Inspect datum edge with micrometer; verify torque on 4-jaw chuck."
                    value={instructions}
                    onChange={e => setInstructions(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setAddStepModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Step to Routing Track</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
