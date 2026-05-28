import React from 'react';
import { 
  LayoutDashboard, 
  UserPlus, 
  FolderHeart, 
  Settings, 
  Activity, 
  Wifi, 
  WifiOff, 
  Menu, 
  X 
} from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, serverStatus, isMobileOpen, setIsMobileOpen }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'admit', label: 'Admit Patient', icon: UserPlus },
    { id: 'directory', label: 'Patient Directory', icon: FolderHeart },
    { id: 'settings', label: 'Server Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        className="mobile-toggle-btn"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Toggle navigation menu"
      >
        {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Main Sidebar Component */}
      <aside className={`sidebar-container ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo-container">
            <Activity className="brand-logo-icon" size={26} />
            <span className="brand-glow-dot"></span>
          </div>
          <div className="brand-text">
            <h2>AETHERA</h2>
            <p>HEALTH SYSTEM</p>
          </div>
        </div>

        {/* Navigation Link Items */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setIsMobileOpen(false); // Auto close sidebar on mobile click
                }}
                className={`nav-link-btn ${isActive ? 'active' : ''}`}
              >
                <div className="nav-icon-wrapper">
                  <IconComponent size={20} />
                </div>
                <span className="nav-label-text">{item.label}</span>
                {isActive && <span className="active-pill"></span>}
              </button>
            );
          })}
        </nav>

        {/* Server Status Indicators in Sidebar Footer */}
        <div className="sidebar-footer">
          <div className={`status-card ${serverStatus.online ? 'online' : 'offline'}`}>
            <div className="status-header">
              <span className="status-indicator-dot"></span>
              <span className="status-label">
                {serverStatus.online ? 'SYSTEM ONLINE' : 'SYSTEM DISCONNECTED'}
              </span>
            </div>
            <p className="status-url-text" title={serverStatus.url}>
              {serverStatus.url.replace(/^https?:\/\//, '')}
            </p>
            <div className="status-icon-badge">
              {serverStatus.online ? (
                <Wifi size={14} className="wifi-icon text-success" />
              ) : (
                <WifiOff size={14} className="wifi-icon text-danger" />
              )}
            </div>
          </div>
          
          <div className="version-info">
            <span>AETHERA HMS v1.2.0</span>
          </div>
        </div>
      </aside>

      {/* Overlay for Mobile Navigation */}
      {isMobileOpen && (
        <div className="sidebar-overlay" onClick={() => setIsMobileOpen(false)}></div>
      )}
    </>
  );
}
