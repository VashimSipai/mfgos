import React from 'react';
import { 
  LayoutDashboard, 
  Boxes, 
  Database, 
  GitFork, 
  FileText, 
  Cpu,
  ClipboardList,
  Layers,
  GitCommit
} from 'lucide-react';

export type NavigationTab = 
  | 'dashboard' 
  | 'inventory' 
  | 'master-data' 
  | 'orders' 
  | 'bom' 
  | 'routings' 
  | 'workflows' 
  | 'docs';

interface SidebarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div className="sidebar-header">
        <div className="logo-icon-box">
          <Cpu size={18} />
        </div>
        <div className="logo-text-group">
          <div className="logo-title">
            MFGOS <span className="logo-version">v1.0</span>
          </div>
          <div className="logo-subtitle">
            Manufacturing OS
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Overview</div>
        
        <button 
          className={`nav-link-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => onTabChange('dashboard')}
        >
          <LayoutDashboard size={16} className="nav-icon" />
          <span>Dashboard</span>
        </button>

        <div className="nav-section-label">1. Supply & Inventory</div>

        <button 
          className={`nav-link-btn ${activeTab === 'master-data' ? 'active' : ''}`}
          onClick={() => onTabChange('master-data')}
        >
          <Database size={16} className="nav-icon" />
          <span>Master Data Catalog</span>
        </button>

        <button 
          className={`nav-link-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => onTabChange('inventory')}
        >
          <Boxes size={16} className="nav-icon" />
          <span>Inventory & Ledger</span>
        </button>

        <div className="nav-section-label">2. Production Core</div>

        <button 
          className={`nav-link-btn ${activeTab === 'bom' ? 'active' : ''}`}
          onClick={() => onTabChange('bom')}
        >
          <Layers size={16} className="nav-icon" />
          <span>BOM & Explosion</span>
        </button>

        <button 
          className={`nav-link-btn ${activeTab === 'routings' ? 'active' : ''}`}
          onClick={() => onTabChange('routings')}
        >
          <GitCommit size={16} className="nav-icon" />
          <span>Routings & Stations</span>
        </button>

        <button 
          className={`nav-link-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => onTabChange('orders')}
        >
          <ClipboardList size={16} className="nav-icon" />
          <span>Production Orders</span>
        </button>

        <div className="nav-section-label">3. Engine & Blueprint</div>

        <button 
          className={`nav-link-btn ${activeTab === 'workflows' ? 'active' : ''}`}
          onClick={() => onTabChange('workflows')}
        >
          <GitFork size={16} className="nav-icon" />
          <span>Workflow Engine</span>
        </button>

        <button 
          className={`nav-link-btn ${activeTab === 'docs' ? 'active' : ''}`}
          onClick={() => onTabChange('docs')}
        >
          <FileText size={16} className="nav-icon" />
          <span>System Blueprint</span>
        </button>
      </nav>

      {/* System Status Footer */}
      <div className="sidebar-footer">
        <div className="plant-indicator">
          <div className="status-dot-pulse" />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Plant 01 • Online
          </span>
        </div>
      </div>
    </aside>
  );
};
