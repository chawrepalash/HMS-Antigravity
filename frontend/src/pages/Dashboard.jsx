import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Bed, 
  Flame, 
  Clock, 
  Activity,
  ArrowUpRight,
  ShieldAlert,
  ServerCrash,
  UserPlus
} from 'lucide-react';
import { getAllPatients } from '../services/api';

export default function Dashboard({ setCurrentPage, serverStatus }) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ward Configuration & Capacities
  const WARD_CAPACITIES = {
    'ICU': 10,
    'General Ward': 50,
    'Emergency': 15,
    'Deluxe Suite': 8
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const data = await getAllPatients();
        setPatients(data || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching dashboard patients:', err);
        setError('Could not establish contact with backend database.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [serverStatus.url]); // Re-fetch if backend server URL changes

  // Compute Occupancies
  const getPatientsByWard = (wardName) => {
    return patients.filter(p => p.ward === wardName).length;
  };

  const getWardOccupancyPercent = (wardName) => {
    const active = getPatientsByWard(wardName);
    const capacity = WARD_CAPACITIES[wardName] || 20;
    return Math.min(Math.round((active / capacity) * 100), 100);
  };

  // Stats Computations
  const totalAdmitted = patients.length;
  const icuCount = getPatientsByWard('ICU');
  const generalCount = getPatientsByWard('General Ward');
  const emergencyCount = getPatientsByWard('Emergency');
  const deluxeCount = getPatientsByWard('Deluxe Suite');

  // Sort patients by date to get recent admissions
  const sortedPatients = [...patients].sort((a, b) => {
    // Fallback: if admitDate is not valid, sort by ID
    return new Date(b.admitDate || Date.now()) - new Date(a.admitDate || Date.now()) || b.id - a.id;
  });
  const recentAdmissions = sortedPatients.slice(0, 5);

  // Render Loader
  if (loading) {
    return (
      <div className="empty-state animate-fade-in" style={{ minHeight: '60vh' }}>
        <div className="brand-logo-container" style={{ width: '60px', height: '60px', animation: 'spinSlow 4s infinite linear' }}>
          <Activity size={32} style={{ color: '#fff' }} />
        </div>
        <h3>Loading System Core...</h3>
        <p>Retrieving patient records from secure cloud server.</p>
      </div>
    );
  }

  // Render Offline State
  if (error || !serverStatus.online) {
    return (
      <div className="animate-fade-in">
        <div className="page-header">
          <div className="header-title-area">
            <h1>Clinical Overview</h1>
            <p>Real-time analytics and ward monitor</p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '40px 20px', textAlign: 'center', border: '1px solid var(--color-danger-glow)' }}>
          <div style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', background: 'hsla(350, 89%, 60%, 0.12)', color: 'var(--color-danger)', marginBottom: '20px' }}>
            <ServerCrash size={48} />
          </div>
          <h2 style={{ marginBottom: '10px' }}>Database Synchronizer Offline</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto 25px auto', fontSize: '0.95rem' }}>
            Your React application is currently unable to communicate with the Spring Boot server at <strong>{serverStatus.url}</strong>.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Retry Synchronizing
            </button>
            <button className="btn btn-secondary" onClick={() => setCurrentPage('settings')}>
              Adjust API Server Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-title-area">
          <h1>Clinical Overview</h1>
          <p>Real-time hospital analytics and ward manager</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCurrentPage('admit')}>
          <UserPlus size={16} />
          Admit New Patient
        </button>
      </div>

      {/* Grid of 4 Premium Stat Cards */}
      <div className="grid-4 stats-container">
        {/* Total Admitted */}
        <div className="glass-panel stat-card-widget">
          <div className="stat-info">
            <h3>Total Patients</h3>
            <div className="stat-number">{totalAdmitted}</div>
            <div className="stat-desc">Currently registered active cases</div>
          </div>
          <div className="stat-icon-wrapper primary">
            <Users size={24} />
          </div>
        </div>

        {/* ICU Beds */}
        <div className="glass-panel stat-card-widget">
          <div className="stat-info">
            <h3>ICU Occupancy</h3>
            <div className="stat-number">{icuCount} / {WARD_CAPACITIES['ICU']}</div>
            <div className="stat-desc">Critical care bed load status</div>
          </div>
          <div className="stat-icon-wrapper danger">
            <Bed size={24} style={{ color: 'var(--color-danger)' }} />
          </div>
        </div>

        {/* Emergency beds */}
        <div className="glass-panel stat-card-widget">
          <div className="stat-info">
            <h3>Emergency Load</h3>
            <div className="stat-number">{emergencyCount} / {WARD_CAPACITIES['Emergency']}</div>
            <div className="stat-desc">Active trauma & triage beds</div>
          </div>
          <div className="stat-icon-wrapper warning">
            <Flame size={24} style={{ color: 'var(--color-warning)' }} />
          </div>
        </div>

        {/* System Load */}
        <div className="glass-panel stat-card-widget">
          <div className="stat-info">
            <h3>General Ward</h3>
            <div className="stat-number">{generalCount} / {WARD_CAPACITIES['General Ward']}</div>
            <div className="stat-desc">Recovering and inpatient wings</div>
          </div>
          <div className="stat-icon-wrapper success">
            <Activity size={24} style={{ color: 'var(--color-success)' }} />
          </div>
        </div>
      </div>

      {/* Analytics & Timeline Panel Row */}
      <div className="dashboard-grid">
        {/* Left Column: Ward Capacities */}
        <div className="glass-panel section-card">
          <div className="section-header">
            <h2>
              <Activity size={18} className="text-secondary" />
              Ward Capacity Visualizer
            </h2>
            <span className="badge badge-primary">LIVE BEDS</span>
          </div>

          <div className="ward-occupancy-list">
            {Object.keys(WARD_CAPACITIES).map((wardName) => {
              const active = getPatientsByWard(wardName);
              const capacity = WARD_CAPACITIES[wardName];
              const pct = getWardOccupancyPercent(wardName);
              
              // Decide progress bar colors
              let barColor = 'var(--color-primary)';
              if (pct >= 80) barColor = 'var(--color-danger)';
              else if (pct >= 50) barColor = 'var(--color-warning)';
              else if (pct > 0) barColor = 'var(--color-success)';

              return (
                <div key={wardName} className="ward-item">
                  <div className="ward-info-row">
                    <span className="ward-name">{wardName}</span>
                    <span className="ward-beds">{active} / {capacity} Beds Occupied ({pct}%)</span>
                  </div>
                  <div className="progress-track">
                    <div 
                      className="progress-fill" 
                      style={{ 
                        width: `${pct}%`,
                        background: barColor,
                        boxShadow: `0 0 10px ${barColor}40`
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Recent Activity Timeline */}
        <div className="glass-panel section-card">
          <div className="section-header">
            <h2>
              <Clock size={18} className="text-secondary" />
              Recent Admissions Log
            </h2>
            <button 
              className="btn-secondary" 
              style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)' }}
              onClick={() => setCurrentPage('directory')}
            >
              View All
            </button>
          </div>

          {recentAdmissions.length === 0 ? (
            <div className="empty-state">
              <Clock size={32} />
              <p>No recent admission records found.</p>
            </div>
          ) : (
            <div className="timeline-list">
              {recentAdmissions.map((patient) => {
                let badgeTheme = 'badge-primary';
                if (patient.ward === 'ICU') badgeTheme = 'badge-danger';
                else if (patient.ward === 'Emergency') badgeTheme = 'badge-warning';
                else if (patient.ward === 'General Ward') badgeTheme = 'badge-success';

                return (
                  <div key={patient.id} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-header">
                      <span className="timeline-title">{patient.name}</span>
                      <span className="timeline-time">{patient.admitDate || 'Today'}</span>
                    </div>
                    <div className="timeline-desc">
                      ID: <strong style={{ color: 'var(--text-primary)' }}>{patient.id}</strong> • Mobile: {patient.mobile}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <span className={`badge ${badgeTheme}`} style={{ fontSize: '0.65rem' }}>
                        {patient.ward}
                      </span>
                      <span className="badge badge-secondary" style={{ fontSize: '0.65rem', textTransform: 'none' }}>
                        {patient.disease}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
