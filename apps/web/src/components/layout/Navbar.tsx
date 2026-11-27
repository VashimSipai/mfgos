import React from 'react';
import { 
  Building2, 
  Factory, 
  RotateCcw, 
  LogIn
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { UserRole } from '../../types';

interface NavbarProps {
  activeOrgId: string;
  activePlantId: string;
  activeRole: UserRole;
  onOrgChange: (orgId: string) => void;
  onPlantChange: (plantId: string) => void;
  onRoleChange: (role: UserRole) => void;
  onResetData: () => void;
  onOpenAuthModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeOrgId,
  activePlantId,
  onOrgChange,
  onPlantChange,
  onResetData,
  onOpenAuthModal
}) => {
  const currentUser = StorageService.getCurrentUser();
  const organizations = StorageService.getOrganizations();
  const plants = StorageService.getPlants().filter(
    p => p.organization_id === activeOrgId
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'OP';
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Multi-Tenant Organization & Plant Switcher */}
        <div className="context-selector-group">
          <Building2 size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
          <select 
            className="context-selector"
            value={activeOrgId}
            onChange={(e) => onOrgChange(e.target.value)}
            title="Active Organization Tenant"
          >
            {organizations.map(org => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>

          <div className="context-divider" />

          {/* Plant Switcher */}
          <Factory size={15} style={{ color: 'var(--text-dim)', flexShrink: 0 }} />
          <select 
            className="context-selector"
            value={activePlantId}
            onChange={(e) => onPlantChange(e.target.value)}
            title="Active Production Plant"
          >
            {plants.length > 0 ? (
              plants.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code})
                </option>
              ))
            ) : (
              <option value="">No Plants Configured</option>
            )}
          </select>
        </div>
      </div>

      <div className="navbar-right">
        {/* Clean Reset Button */}
        <button 
          className="btn btn-secondary btn-sm"
          onClick={onResetData}
          title="Reset database to initial demo seeds"
        >
          <RotateCcw size={13} />
          <span>Reset Demo</span>
        </button>

        {/* User Identity / IAM Trigger */}
        <div 
          className="user-profile-pill" 
          onClick={onOpenAuthModal}
          title="Click to switch operator profile or manage credentials"
        >
          <div className="user-avatar-circle">
            {getInitials(currentUser.full_name)}
          </div>
          <div className="user-info-column">
            <span className="user-name">{currentUser.full_name}</span>
            <span className="user-role-label">{currentUser.role}</span>
          </div>
          <LogIn size={13} style={{ color: 'var(--text-dim)', marginLeft: 4 }} />
        </div>
      </div>
    </header>
  );
};
