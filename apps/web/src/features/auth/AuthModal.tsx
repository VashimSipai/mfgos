import React, { useState } from 'react';
import { 
  ShieldCheck, 
  User, 
  Lock, 
  Building2, 
  ArrowRight, 
  X, 
  Sparkles,
  KeyRound
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { UserRole, UserProfile } from '../../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
}

const DEMO_ACCOUNTS: Array<{
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  badgeClass: string;
  desc: string;
}> = [
  {
    name: 'Vashim Sipai',
    email: 'admin@mfgos.io',
    role: 'SUPER_ADMIN',
    roleLabel: 'Super Administrator',
    badgeClass: 'badge-purple',
    desc: 'Full enterprise control, multi-tenant plant administration & RLS configuration'
  },
  {
    name: 'Sarah Jenkins',
    email: 'production.mgr@mfgos.io',
    role: 'PROD_MGR',
    roleLabel: 'Production Manager',
    badgeClass: 'badge-blue',
    desc: 'BOM configuration, routing capacity scheduling & work order releases'
  },
  {
    name: 'Mateo Rossi',
    email: 'cnc.operator@mfgos.io',
    role: 'PROD_OPERATOR',
    roleLabel: 'CNC Machine Operator',
    badgeClass: 'badge-amber',
    desc: 'Shop-floor traveler execution, step timestamping & scrap quantity logging'
  },
  {
    name: 'Marcus Vance',
    email: 'warehouse.mgr@mfgos.io',
    role: 'WHS_MGR',
    roleLabel: 'Warehouse Manager',
    badgeClass: 'badge-emerald',
    desc: 'Double-entry stock movement receipts, dispatch transfers & bin audits'
  },
  {
    name: 'Dr. Aris Thorne',
    email: 'qc.inspector@mfgos.io',
    role: 'QC_INSPECTOR',
    roleLabel: 'Zeiss Quality Inspector',
    badgeClass: 'badge-rose',
    desc: 'CMM tolerance gates, non-conformance logging & sign-off approvals'
  }
];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [authTab, setAuthTab] = useState<'signin' | 'signup' | 'demo'>('demo');
  
  // Sign in state
  const [email, setEmail] = useState('admin@mfgos.io');
  const [password, setPassword] = useState('••••••••••••');
  const [selectedRole, setSelectedRole] = useState<UserRole>('SUPER_ADMIN');

  // Sign up state
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [industry, setIndustry] = useState('Precision Mechanical Engineering');
  const [regEmail, setRegEmail] = useState('');

  if (!isOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const user = StorageService.login(email, selectedRole);
    onAuthSuccess(user);
    onClose();
  };

  const handleQuickDemoLogin = (account: typeof DEMO_ACCOUNTS[0]) => {
    const user = StorageService.login(account.email, account.role, account.name);
    onAuthSuccess(user);
    onClose();
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !regEmail) return;
    const user = StorageService.login(regEmail, 'SUPER_ADMIN', fullName);
    onAuthSuccess(user);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="kpi-icon-box" style={{ width: 34, height: 34 }}>
              <ShieldCheck size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
                Identity & Access Management (IAM)
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Multi-Tenant Authentication & Role Delegation
              </p>
            </div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="tab-list" style={{ padding: '0 24px', marginBottom: 0 }}>
          <button 
            className={`tab-btn ${authTab === 'demo' ? 'active' : ''}`}
            onClick={() => setAuthTab('demo')}
          >
            <Sparkles size={15} style={{ color: 'var(--accent-amber)' }} />
            <span>Quick Demo Switcher</span>
          </button>
          <button 
            className={`tab-btn ${authTab === 'signin' ? 'active' : ''}`}
            onClick={() => setAuthTab('signin')}
          >
            <KeyRound size={15} />
            <span>Sign In</span>
          </button>
          <button 
            className={`tab-btn ${authTab === 'signup' ? 'active' : ''}`}
            onClick={() => setAuthTab('signup')}
          >
            <Building2 size={15} />
            <span>New Enterprise</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {/* 1. Quick Demo Switcher */}
          {authTab === 'demo' && (
            <div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                Instantly switch authentication context between manufacturing roles to evaluate Row-Level Security and permission barriers during reviews:
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {DEMO_ACCOUNTS.map(acc => (
                  <div 
                    key={acc.role}
                    onClick={() => handleQuickDemoLogin(acc)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>
                          {acc.name}
                        </span>
                        <span className={`badge ${acc.badgeClass}`} style={{ fontSize: '0.72rem' }}>
                          {acc.roleLabel}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        {acc.desc}
                      </div>
                    </div>

                    <div style={{ color: 'var(--primary)', opacity: 0.8 }}>
                      <ArrowRight size={16} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Formal Sign In */}
          {authTab === 'signin' && (
            <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="field-label">Enterprise Corporate Email</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                  <input 
                    type="email" 
                    className="text-input" 
                    style={{ paddingLeft: 38 }}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                  <input 
                    type="password" 
                    className="text-input" 
                    style={{ paddingLeft: 38 }}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Assign Role Boundary</label>
                <select 
                  className="select-input"
                  value={selectedRole}
                  onChange={e => setSelectedRole(e.target.value as UserRole)}
                >
                  <option value="SUPER_ADMIN">Super Administrator (All Access)</option>
                  <option value="PROD_MGR">Production Manager (BOM, Routing, Orders)</option>
                  <option value="PROD_OPERATOR">Machine Operator (Traveler Execution)</option>
                  <option value="WHS_MGR">Warehouse Manager (Stock & Ledger)</option>
                  <option value="QC_INSPECTOR">Quality Inspector (CMM Gates & Sign-offs)</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
                <KeyRound size={16} />
                <span>Sign In to Manufacturing Portal</span>
              </button>
            </form>
          )}

          {/* 3. Register Company */}
          {authTab === 'signup' && (
            <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="field-label">Lead Administrator Name</label>
                <input 
                  type="text" 
                  className="text-input" 
                  placeholder="e.g. Vashim Sipai"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label">Company / Entity Name</label>
                <input 
                  type="text" 
                  className="text-input" 
                  placeholder="e.g. Apex Precision Machining Ltd."
                  value={orgName}
                  onChange={e => setOrgName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label">Industry Classification</label>
                <select 
                  className="select-input"
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                >
                  <option value="Precision Mechanical Engineering">Precision Mechanical Engineering</option>
                  <option value="Commercial Furniture Manufacturing">Commercial Furniture Manufacturing</option>
                  <option value="Textile & Garment Processing">Textile & Garment Processing</option>
                  <option value="Electronics & PCB Assembly">Electronics & PCB Assembly</option>
                </select>
              </div>

              <div>
                <label className="field-label">Corporate Email</label>
                <input 
                  type="email" 
                  className="text-input" 
                  placeholder="admin@yourplant.com"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
                <Building2 size={16} />
                <span>Initialize Multi-Tenant Workspace</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
