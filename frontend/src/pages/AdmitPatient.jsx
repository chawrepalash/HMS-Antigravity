import React, { useState, useEffect } from 'react';
import { 
  UserPlus, 
  User, 
  Phone, 
  Stethoscope, 
  Bed, 
  Hash, 
  CheckCircle, 
  AlertTriangle,
  Loader2 
} from 'lucide-react';
import { admitPatient, getAllPatients } from '../services/api';

export default function AdmitPatient({ setCurrentPage, serverStatus }) {
  // Pre-load patients to calculate active capacities & avoid ID collisions
  const [existingPatients, setExistingPatients] = useState([]);
  const [loadingCapacities, setLoadingCapacities] = useState(true);

  // Form states
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    mobile: '',
    disease: '',
    ward: 'General Ward'
  });

  // Action states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success'|'error', text: '' }

  // Quick select disease list
  const COMMON_DISEASES = [
    'COVID-19 Infection',
    'Cardiac Arrythmia',
    'Acute Appendicitis',
    'Influenza Type A',
    'Chronic Migraine',
    'Severe Pneumonia',
    'Orthopedic Trauma'
  ];

  // Ward capacities configuration
  const WARD_CAPACITIES = {
    'ICU': 10,
    'General Ward': 50,
    'Emergency': 15,
    'Deluxe Suite': 8
  };

  useEffect(() => {
    const loadCapacities = async () => {
      try {
        const patients = await getAllPatients();
        setExistingPatients(patients || []);
        
        // Auto-generate a unique ID that doesn't conflict
        generateNewId(patients);
      } catch (err) {
        console.error('Error pre-loading capacities:', err);
        // Generates basic random ID anyway
        generateNewId([]);
      } finally {
        setLoadingCapacities(false);
      }
    };

    loadCapacities();
  }, [serverStatus.url]);

  const generateNewId = (patientsList) => {
    let attempts = 0;
    let proposedId;
    const takenIds = new Set(patientsList.map(p => p.id));
    
    do {
      proposedId = Math.floor(1000 + Math.random() * 9000); // 4 digit ID
      attempts++;
    } while (takenIds.has(proposedId) && attempts < 100);

    setFormData(prev => ({ ...prev, id: proposedId.toString() }));
  };

  const getWardOccupiedCount = (wardName) => {
    return existingPatients.filter(p => p.ward === wardName).length;
  };

  const getWardOccupancyPercent = (wardName) => {
    const active = getWardOccupiedCount(wardName);
    const capacity = WARD_CAPACITIES[wardName] || 20;
    return Math.min(Math.round((active / capacity) * 100), 100);
  };

  // Form input handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const selectDiseasePreset = (diseaseName) => {
    setFormData(prev => ({ ...prev, disease: diseaseName }));
  };

  const selectWard = (wardName) => {
    setFormData(prev => ({ ...prev, ward: wardName }));
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    // Basic Validation
    if (!formData.id || !formData.name || !formData.mobile || !formData.disease || !formData.ward) {
      setStatusMessage({
        type: 'error',
        text: 'All admission registration fields are strictly required.'
      });
      return;
    }

    if (isNaN(parseInt(formData.id))) {
      setStatusMessage({
        type: 'error',
        text: 'Patient ID must be a valid integer number.'
      });
      return;
    }

    if (!/^\+?[0-9\s\-]{6,20}$/.test(formData.mobile)) {
      setStatusMessage({
        type: 'error',
        text: 'Please input a valid mobile contact number.'
      });
      return;
    }

    // Ward fullness check
    const occupied = getWardOccupiedCount(formData.ward);
    const capacity = WARD_CAPACITIES[formData.ward];
    if (occupied >= capacity) {
      setStatusMessage({
        type: 'error',
        text: `Unable to admit: ${formData.ward} has reached absolute capacity of ${capacity} beds.`
      });
      return;
    }

    // Call API
    setIsSubmitting(true);
    try {
      const response = await admitPatient(formData);
      
      if (response.success) {
        setStatusMessage({
          type: 'success',
          text: response.message || 'Patient admitted and database synced successfully!'
        });
        
        // Update local list to recalculate capacities
        const newPatient = {
          id: parseInt(formData.id),
          name: formData.name,
          mobile: formData.mobile,
          disease: formData.disease,
          ward: formData.ward,
          admitDate: 'Just Now'
        };
        const updatedPatients = [...existingPatients, newPatient];
        setExistingPatients(updatedPatients);

        // Reset form except ID (regenerate it)
        setFormData({
          id: '',
          name: '',
          mobile: '',
          disease: '',
          ward: 'General Ward'
        });
        generateNewId(updatedPatients);
      } else {
        setStatusMessage({
          type: 'error',
          text: response.message || 'The database returned a transaction fault.'
        });
      }
    } catch (err) {
      console.error('Error admitting patient:', err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Network loss: could not contact Spring Boot database.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in form-card-container">
      {/* Page Header */}
      <div className="page-header" style={{ maxWidth: 'none', margin: '0 0 30px 0' }}>
        <div className="header-title-area">
          <h1>Inpatient Admission</h1>
          <p>Register a new patient into the secure clinical database</p>
        </div>
        <button className="btn btn-secondary" onClick={() => setCurrentPage('dashboard')}>
          Back to Overview
        </button>
      </div>

      {/* Main Glassmorphic Form Card */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div className="form-title-bar">
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserPlus size={20} className="text-secondary" />
            Patient Clinical Intake Form
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="form-content-area">
          {/* Action Notification Alert Banner */}
          {statusMessage && (
            <div 
              className={`glass-panel animate-fade-in`} 
              style={{ 
                padding: '16px', 
                marginBottom: '25px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                border: `1px solid ${statusMessage.type === 'success' ? 'var(--color-success-glow)' : 'var(--color-danger-glow)'}`,
                background: statusMessage.type === 'success' ? 'hsla(142, 72%, 43%, 0.08)' : 'hsla(350, 89%, 60%, 0.08)'
              }}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle className="text-success" size={24} style={{ flexShrink: 0 }} />
              ) : (
                <AlertTriangle className="text-danger" size={24} style={{ flexShrink: 0 }} />
              )}
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.9rem', fontWeight: 600, color: statusMessage.type === 'success' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                  {statusMessage.type === 'success' ? 'Intake Successful' : 'Intake Error'}
                </p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{statusMessage.text}</p>
              </div>
              {statusMessage.type === 'success' && (
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)' }}
                  onClick={() => setCurrentPage('directory')}
                >
                  View Records
                </button>
              )}
            </div>
          )}

          {/* Form Fields Grid */}
          <div className="grid-2">
            {/* ID Input */}
            <div className="form-group">
              <label className="form-label" htmlFor="patient-id">
                <Hash size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                Patient Admission ID (Unique Integer)
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  id="patient-id"
                  name="id"
                  value={formData.id}
                  onChange={handleInputChange}
                  placeholder="e.g. 5231"
                  className="form-input"
                  style={{ fontWeight: 600, letterSpacing: '0.05em' }}
                  disabled={isSubmitting}
                />
                <button 
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0 16px', whiteSpace: 'nowrap' }}
                  onClick={() => generateNewId(existingPatients)}
                  disabled={isSubmitting}
                >
                  Regen ID
                </button>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Automatically generated unique code to prevent database conflicts.
              </span>
            </div>

            {/* Name Input */}
            <div className="form-group">
              <label className="form-label" htmlFor="patient-name">
                <User size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                Patient Full Name
              </label>
              <input 
                type="text" 
                id="patient-name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter patient full legal name"
                className="form-input"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid-2">
            {/* Mobile Number */}
            <div className="form-group">
              <label className="form-label" htmlFor="patient-mobile">
                <Phone size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                Contact Mobile Number
              </label>
              <input 
                type="text" 
                id="patient-mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleInputChange}
                placeholder="e.g. +91 9876543210"
                className="form-input"
                disabled={isSubmitting}
              />
            </div>

            {/* Disease Field */}
            <div className="form-group">
              <label className="form-label" htmlFor="patient-disease">
                <Stethoscope size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                Diagnosed Medical Condition / Disease
              </label>
              <input 
                type="text" 
                id="patient-disease"
                name="disease"
                value={formData.disease}
                onChange={handleInputChange}
                placeholder="Enter symptom, trauma code, or condition"
                className="form-input"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Quick-Select Disease Presets */}
          <div className="form-group" style={{ marginBottom: '30px' }}>
            <span className="form-label" style={{ fontSize: '0.8rem' }}>Quick-fill Standard Medical Conditions</span>
            <div className="chips-container">
              {COMMON_DISEASES.map((disease) => {
                const isActive = formData.disease === disease;
                return (
                  <button
                    key={disease}
                    type="button"
                    className={`disease-chip-btn ${isActive ? 'active' : ''}`}
                    onClick={() => selectDiseasePreset(disease)}
                    disabled={isSubmitting}
                  >
                    {disease}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Ward Selector Card Area */}
          <div className="form-group" style={{ marginBottom: '35px' }}>
            <label className="form-label">
              <Bed size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
              Select Admission Care Ward & Bed Allocation
            </label>
            
            {loadingCapacities ? (
              <div className="empty-state" style={{ padding: '20px' }}>
                <Loader2 className="brand-logo-icon" size={20} style={{ animation: 'spinSlow 2s infinite linear' }} />
                <p style={{ fontSize: '0.8rem' }}>Loading active beds allocation grid...</p>
              </div>
            ) : (
              <div className="ward-layout-selector">
                {Object.keys(WARD_CAPACITIES).map((wardName) => {
                  const capacity = WARD_CAPACITIES[wardName];
                  const occupied = getWardOccupiedCount(wardName);
                  const active = formData.ward === wardName;
                  const pct = getWardOccupancyPercent(wardName);
                  const isFull = occupied >= capacity;

                  return (
                    <button
                      key={wardName}
                      type="button"
                      className={`ward-card-btn ${active ? 'active' : ''}`}
                      style={{ opacity: isFull ? 0.65 : 1, cursor: isFull && !active ? 'not-allowed' : 'pointer' }}
                      onClick={() => !isFull && selectWard(wardName)}
                      disabled={isSubmitting || (isFull && !active)}
                    >
                      <div className="ward-card-title">{wardName}</div>
                      <div className="ward-card-meta">
                        {isFull ? (
                          <span className="text-danger" style={{ fontWeight: 600 }}>WARD FULL</span>
                        ) : (
                          `${capacity - occupied} Beds Left`
                        )}
                      </div>
                      <div className="ward-card-capacity">
                        <div 
                          className="ward-card-fill" 
                          style={{ 
                            width: `${pct}%`,
                            backgroundColor: pct >= 80 ? 'var(--color-danger)' : pct >= 50 ? 'var(--color-warning)' : 'var(--color-success)'
                          }}
                        ></div>
                      </div>
                      {active && (
                        <div 
                          style={{ 
                            position: 'absolute', 
                            right: '8px', 
                            top: '8px', 
                            width: '8px', 
                            height: '8px', 
                            borderRadius: '50%', 
                            background: 'var(--color-primary)',
                            boxShadow: '0 0 8px var(--color-primary)' 
                          }}
                        ></div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Form Action Buttons */}
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => setCurrentPage('dashboard')}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ minWidth: '150px' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="wifi-icon" style={{ animation: 'spinSlow 1.5s infinite linear' }} />
                  Processing...
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Authorize Intake
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
