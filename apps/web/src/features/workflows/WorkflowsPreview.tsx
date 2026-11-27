import React, { useState } from 'react';
import { 
  Plus, 
  ArrowRight,
  X
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { Workflow, WorkflowStage, UserRole } from '../../types';

export const WorkflowsPreview: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>(StorageService.getWorkflows());
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>(workflows[0]?.id || '');
  const [addStageModalOpen, setAddStageModalOpen] = useState(false);

  // New Stage form
  const [stageName, setStageName] = useState('');
  const [stageCode, setStageCode] = useState('');
  const [requiredRole, setRequiredRole] = useState<UserRole>('PROD_OPERATOR');
  const [requiresQc, setRequiresQc] = useState(false);
  const [durationHours, setDurationHours] = useState(2.0);

  const activeWorkflow = workflows.find(w => w.id === selectedWorkflowId) || workflows[0];

  const handleAddStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageName || !stageCode) return;

    const newStage: WorkflowStage = {
      id: `stg-${Date.now()}`,
      stage_code: stageCode.toUpperCase(),
      stage_name: stageName,
      sequence_order: (activeWorkflow?.stages.length || 0) + 1,
      required_role: requiredRole,
      requires_qc: requiresQc,
      estimated_duration_hours: Number(durationHours)
    };

    const updatedWorkflows = workflows.map(wf => {
      if (wf.id === activeWorkflow.id) {
        return {
          ...wf,
          stages: [...wf.stages, newStage]
        };
      }
      return wf;
    });

    setWorkflows(updatedWorkflows);
    setStageName('');
    setStageCode('');
    setAddStageModalOpen(false);
  };

  const handleToggleQcGate = (stageId: string) => {
    setWorkflows(prev => prev.map(wf => {
      if (wf.id !== activeWorkflow.id) return wf;
      return {
        ...wf,
        stages: wf.stages.map(s => s.id === stageId ? { ...s, requires_qc: !s.requires_qc } : s)
      };
    }));
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Configurable Workflow Routing Engine</h1>
          <p className="page-subtitle">
            Dynamic finite state machine routing, gating quality checkpoints, and role access without code changes.
          </p>
        </div>

        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setAddStageModalOpen(true)}>
            <Plus size={14} />
            <span>Add Stage</span>
          </button>
        </div>
      </div>

      {/* Industry Workflow Selector (Dynamic Adaptability Showcase) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 16, marginBottom: 24 }}>
        {workflows.map(wf => {
          const isSelected = wf.id === activeWorkflow.id;
          return (
            <div 
              key={wf.id}
              onClick={() => setSelectedWorkflowId(wf.id)}
              className="card"
              style={{
                cursor: 'pointer',
                borderColor: isSelected ? 'var(--primary)' : 'var(--border-subtle)',
                background: isSelected ? 'var(--bg-subtle)' : 'var(--bg-card)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="sku-tag">{wf.code}</span>
                <span className="badge badge-purple">{wf.industry_preset}</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', marginBottom: 4 }}>
                {wf.name}
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                {wf.description}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                <span>Stages: <strong style={{ color: '#fff' }}>{wf.stages.length}</strong></span>
                <span>QC Gates: <strong style={{ color: 'var(--accent-purple)' }}>{wf.stages.filter(s => s.requires_qc).length}</strong></span>
                <span style={{ color: isSelected ? 'var(--primary)' : 'var(--text-dim)', fontWeight: 600 }}>
                  {isSelected ? '● Active in Pipeline' : 'Click to inspect'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Pipeline Representation */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Live Visual Execution Pipeline</h2>
            <p className="card-subtitle">
              Current state machine configuration for <strong>{activeWorkflow.name}</strong>
            </p>
          </div>
          <div className="status-pill">
            <span className="status-dot status-dot-emerald" />
            <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>FSM Schema Valid</span>
          </div>
        </div>

        <div className="workflow-stepper">
          {activeWorkflow.stages.map((stage, idx) => (
            <React.Fragment key={stage.id}>
              <div className={`workflow-step-card ${stage.requires_qc ? 'active' : ''}`} style={{ minWidth: 200 }}>
                <div className="step-num-badge">
                  <span>STAGE 0{stage.sequence_order}</span>
                  {stage.requires_qc && (
                    <span className="badge badge-purple" style={{ fontSize: '0.625rem', padding: '1px 6px' }}>
                      Mandatory QC
                    </span>
                  )}
                </div>
                <div className="step-name">
                  {stage.stage_name}
                </div>
                <div className="step-meta" style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div>Code: <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{stage.stage_code}</strong></div>
                  <div>Role: <strong style={{ color: 'var(--primary)' }}>{stage.required_role}</strong></div>
                  <div>Est: <strong>{stage.estimated_duration_hours}h</strong></div>
                </div>
              </div>
              {idx < activeWorkflow.stages.length - 1 && (
                <div className="step-arrow">
                  <ArrowRight size={16} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Table: Configured Stages Breakdown */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
          <h3 className="card-title">Configured Stage Rules & Role Attribution</h3>
          <p className="card-subtitle">
            Database records read by web dashboard and Flutter mobile app to enforce stage transitions
          </p>
        </div>

        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="mfgos-table">
            <thead>
              <tr>
                <th>Seq #</th>
                <th>Stage Identifier</th>
                <th>Stage Display Title</th>
                <th>Permitted Execution Role</th>
                <th>Quality Gate Required?</th>
                <th>Est. Cycle Time</th>
                <th>Transition Status</th>
              </tr>
            </thead>
            <tbody>
              {activeWorkflow.stages.map((stage) => (
                <tr key={stage.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                    0{stage.sequence_order}
                  </td>
                  <td>
                    <span className="sku-tag">{stage.stage_code}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#fff' }}>{stage.stage_name}</strong>
                  </td>
                  <td>
                    <span className="badge badge-cyan">{stage.required_role}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleToggleQcGate(stage.id)}
                      className={`badge ${stage.requires_qc ? 'badge-purple' : 'badge-slate'}`}
                      style={{ cursor: 'pointer', border: 'none' }}
                      title="Click to toggle mandatory QC gate"
                    >
                      {stage.requires_qc ? 'Mandatory QC Gate' : 'Standard Step (Enable QC)'}
                    </button>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {stage.estimated_duration_hours} Hours
                  </td>
                  <td>
                    <div className="status-pill">
                      <span className="status-dot status-dot-emerald" />
                      <span>Enforced</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Custom Stage Modal */}
      {addStageModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Configure Additional Stage</h3>
              <button className="icon-btn-ghost" onClick={() => setAddStageModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddStage}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Target Workflow Template</label>
                  <input 
                    type="text" 
                    disabled 
                    className="form-input" 
                    value={activeWorkflow.name}
                    style={{ opacity: 0.6 }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Stage Code (Unique ID)</label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. STAGE_HEAT_TREAT"
                      className="form-input"
                      value={stageCode}
                      onChange={(e) => setStageCode(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Est. Duration (Hours)</label>
                    <input 
                      type="number"
                      step="any"
                      min="0.5"
                      className="form-input"
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Stage Display Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Induction Hardening & Stress Relief"
                    className="form-input"
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Authorized Role Required for Execution</label>
                  <select 
                    className="form-select"
                    value={requiredRole}
                    onChange={(e) => setRequiredRole(e.target.value as UserRole)}
                  >
                    <option value="PROD_OPERATOR">Production Operator</option>
                    <option value="QC_INSPECTOR">Quality Inspector</option>
                    <option value="WHS_MGR">Warehouse Manager</option>
                    <option value="PROD_MGR">Production Manager</option>
                  </select>
                </div>

                <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
                  <input 
                    type="checkbox"
                    id="chkQc"
                    checked={requiresQc}
                    onChange={(e) => setRequiresQc(e.target.checked)}
                    style={{ width: 16, height: 16, accentColor: 'var(--primary)', cursor: 'pointer' }}
                  />
                  <label htmlFor="chkQc" style={{ fontSize: '0.8125rem', color: '#fff', cursor: 'pointer' }}>
                    Require formal Quality Inspector sign-off gate before proceeding
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setAddStageModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Stage to Workflow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
