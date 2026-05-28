import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Activity, 
  Calendar, 
  Phone, 
  Stethoscope, 
  Bed, 
  User, 
  ShieldCheck, 
  ExternalLink,
  ChevronRight,
  RefreshCw,
  ServerCrash
} from 'lucide-react';
import { getAllPatients } from '../services/api';

export default function PatientDirectory({ setCurrentPage, serverStatus }) {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWard, setSelectedWard] = useState('All');
  const [selectedPatient, setSelectedPatient] = useState(null); // Detailed profile modal target

  const WARD_OPTIONS = ['All', 'ICU', 'General Ward', 'Emergency', 'Deluxe Suite'];

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const data = await getAllPatients();
      setPatients(data || []);
      setFilteredPatients(data || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching directory patients:', err);
      setError('Could not retrieve patient archives from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [serverStatus.url]);

  // Run filter logic whenever query or ward selection changes
  useEffect(() => {
    let result = [...patients];

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.id.toString().includes(query) ||
        p.mobile.includes(query)
      );
    }

    if (selectedWard !== 'All') {
      result = result.filter(p => p.ward === selectedWard);
    }

    setFilteredPatients(result);
  }, [searchQuery, selectedWard, patients]);

  // Formatter for Dates
  const formatIntakeDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      // In Java, Date is returned as YYYY-MM-DD or Unix MS
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // Helper to extract patient name initials for avatar
  const getInitials = (name) => {
    if (!name) return 'PT';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div className="empty-state animate-fade-in" style={{ minHeight: '60vh' }}>
        <div className="brand-logo-container" style={{ width: '60px', height: '60px', animation: 'spinSlow 4s infinite linear' }}>
          <Activity size={32} style={{ color: '#fff' }} />
        </div>
        <h3>Retrieving Medical Archives...</h3>
        <p>Syncing directory listings with cloud PostgreSQL schema.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-title-area">
          <h1>Clinical Directory</h1>
          <p>Search, filter, and view secure electronic patient records</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={fetchPatients} title="Reload records">
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setCurrentPage('admit')}>
            New Admission
          </button>
        </div>
      </div>

      {/* Directory Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedPatient ? '2fr 1fr' : '1fr', gap: '30px', transition: 'all 0.3s ease' }}>
        {/* Main List Section */}
        <div>
          {/* Controls Bar (Search + Filter Wards) */}
          <div className="directory-controls">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                placeholder="Search patient by full name, record ID, or contact number..."
                className="form-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'hsla(223, 47%, 8%, 0.8)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0 16px' }}>
              <Filter size={16} className="text-secondary" />
              <select 
                className="form-input filter-select"
                style={{ background: 'transparent', border: 'none', padding: '10px 30px 10px 0', width: '150px' }}
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
              >
                {WARD_OPTIONS.map(ward => (
                  <option key={ward} value={ward} style={{ background: 'var(--bg-surface-solid)', color: '#fff' }}>
                    {ward === 'All' ? 'All Wards' : ward}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Database Table or Empty Screen */}
          {error || !serverStatus.online ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', border: '1px solid var(--color-danger-glow)' }}>
              <ServerCrash size={40} className="text-danger" style={{ marginBottom: '14px' }} />
              <h3>Secure Repository Offline</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '8px 0 20px 0' }}>
                Cannot fetch patient database table at base URL: <strong>{serverStatus.url}</strong>
              </p>
              <button className="btn btn-secondary" onClick={() => setCurrentPage('settings')}>
                Inspect Server Settings
              </button>
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="glass-panel empty-state">
              <Bed size={40} style={{ color: 'var(--text-muted)' }} />
              <h3>No Clinical Records Located</h3>
              <p>Try refining your search terms or filter ward selection.</p>
              <button className="btn btn-primary" onClick={() => { setSearchQuery(''); setSelectedWard('All'); }}>
                Clear Active Filters
              </button>
            </div>
          ) : (
            <div className="table-responsive-wrapper">
              <table className="patient-table-element">
                <thead>
                  <tr>
                    <th>Patient Details</th>
                    <th>Mobile</th>
                    <th>Diagnosis</th>
                    <th>Care Ward</th>
                    <th>Admission Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map((patient) => {
                    let wardBadgeTheme = 'badge-primary';
                    if (patient.ward === 'ICU') wardBadgeTheme = 'badge-danger';
                    else if (patient.ward === 'Emergency') wardBadgeTheme = 'badge-warning';
                    else if (patient.ward === 'General Ward') wardBadgeTheme = 'badge-success';

                    const isSelected = selectedPatient && selectedPatient.id === patient.id;

                    return (
                      <tr 
                        key={patient.id} 
                        onClick={() => setSelectedPatient(isSelected ? null : patient)}
                        style={{ cursor: 'pointer', backgroundColor: isSelected ? 'hsla(217, 91%, 60%, 0.08)' : '' }}
                      >
                        <td>
                          <div className="patient-profile-cell">
                            <div className="patient-avatar">
                              {getInitials(patient.name)}
                            </div>
                            <div>
                              <div className="patient-detail-name">{patient.name}</div>
                              <div className="patient-detail-id">Record ID: #{patient.id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                            <Phone size={12} className="text-muted" />
                            {patient.mobile}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                            <Stethoscope size={13} className="text-secondary" />
                            {patient.disease}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${wardBadgeTheme}`}>
                            {patient.ward}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                            <Calendar size={12} className="text-muted" />
                            {formatIntakeDate(patient.admitDate)}
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <ChevronRight size={16} className="text-muted" style={{ transform: isSelected ? 'rotate(90deg)' : '', transition: 'transform 0.2s ease' }} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Side Column: Floating Detailed Medical Record Card */}
        {selectedPatient && (
          <div className="glass-panel animate-fade-in" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden', height: 'fit-content', border: '1px solid var(--border-glow)' }}>
            <div className="form-title-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} className="text-success" />
                Electronic Record
              </h2>
              <button 
                className="btn-secondary" 
                style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem' }}
                onClick={() => setSelectedPatient(null)}
              >
                Close
              </button>
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Profile Card Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                <div className="patient-avatar" style={{ width: '48px', height: '48px', fontSize: '1.1rem' }}>
                  {getInitials(selectedPatient.name)}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selectedPatient.name}</h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered Patient ID: #{selectedPatient.id}</p>
                </div>
              </div>

              {/* Records Parameters */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group" style={{ margin: '0' }}>
                  <span className="form-label" style={{ fontSize: '0.75rem' }}>Contact Mobile</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <Phone size={14} className="text-secondary" />
                    <strong>{selectedPatient.mobile}</strong>
                  </div>
                </div>

                <div className="form-group" style={{ margin: '0' }}>
                  <span className="form-label" style={{ fontSize: '0.75rem' }}>Primary Diagnosis</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <Stethoscope size={14} className="text-secondary" />
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{selectedPatient.disease}</span>
                  </div>
                </div>

                <div className="form-group" style={{ margin: '0' }}>
                  <span className="form-label" style={{ fontSize: '0.75rem' }}>Care Wing / Allocated Bed</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <Bed size={14} className="text-secondary" />
                    <span>{selectedPatient.ward}</span>
                  </div>
                </div>

                <div className="form-group" style={{ margin: '0' }}>
                  <span className="form-label" style={{ fontSize: '0.75rem' }}>Intake Authorization Date</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <Calendar size={14} className="text-secondary" />
                    <span>{formatIntakeDate(selectedPatient.admitDate)}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', fontSize: '0.8rem' }}
                  onClick={() => alert(`Synchronizing secure discharge process for ${selectedPatient.name} (Patient ID: ${selectedPatient.id}). Since the backend PatientController currently doesn't implement a DELETE endpoint, this discharge is mocked on the frontend side.`)}
                >
                  <ExternalLink size={14} />
                  Approve Discharge
                </button>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  <span>HIPAA & HL7 Encrypted Record</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
