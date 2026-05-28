import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Server, 
  Wifi, 
  WifiOff, 
  Database, 
  Terminal, 
  Copy, 
  Check, 
  Play, 
  AlertTriangle 
} from 'lucide-react';
import { getBackendUrl, setBackendUrl, checkHealth, resetBackendUrl } from '../services/api';

export default function SettingsPage({ serverStatus, triggerServerStatusCheck }) {
  const [currentUrl, setCurrentUrl] = useState('');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [testResult, setTestResult] = useState(null); // { online: boolean, responseTime: number, message: string }
  const [testing, setTesting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Default targets
  const LOCAL_DEFAULT = 'http://localhost:8086';
  const RENDER_DEFAULT = 'https://hospital-mangement-system.onrender.com'; // Standard placeholder

  useEffect(() => {
    const activeUrl = getBackendUrl();
    setCurrentUrl(activeUrl);
    setCustomUrlInput(activeUrl);
  }, [serverStatus.url]);

  // SQL Script for table creation
  const SQL_SCRIPT = `CREATE TABLE IF NOT EXISTS patients (
    patient_id INT PRIMARY KEY,
    patient_name VARCHAR(255) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    disease VARCHAR(255) NOT NULL,
    ward VARCHAR(255) NOT NULL,
    admit_date DATE NOT NULL
);`;

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(SQL_SCRIPT);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleTestAndSave = async (urlToTest) => {
    setTesting(true);
    setTestResult(null);
    
    // Clean up trailing slash
    const sanitizedUrl = urlToTest.trim().replace(/\/$/, '');
    
    try {
      const result = await checkHealth(sanitizedUrl);
      setTestResult(result);
      
      if (result.online) {
        // Save to API local storage
        setBackendUrl(sanitizedUrl);
        setCurrentUrl(sanitizedUrl);
        // Alert main App wrapper to update its sidebar status
        triggerServerStatusCheck();
      }
    } catch (err) {
      setTestResult({
        online: false,
        message: 'Intake Error: Failed to perform connection test.'
      });
    } finally {
      setTesting(false);
    }
  };

  const handleReset = () => {
    const active = resetBackendUrl();
    setCurrentUrl(active);
    setCustomUrlInput(active);
    triggerServerStatusCheck();
    setTestResult({
      online: true,
      message: 'API path successfully reset to standard environment settings.'
    });
  };

  return (
    <div className="animate-fade-in settings-grid">
      {/* Left Column: API Configurations */}
      <div className="settings-option-panel">
        {/* Main Settings Card */}
        <div className="glass-panel" style={{ padding: '26px' }}>
          <div className="section-header" style={{ marginBottom: '16px', paddingBottom: '10px' }}>
            <h2>
              <Server size={18} className="text-secondary" />
              API Connectivity Switcher
            </h2>
            <span className={`badge ${serverStatus.online ? 'badge-success' : 'badge-danger'}`}>
              {serverStatus.online ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>
          <p className="card-description-text">
            Adjust which backend database instance your Hospital Management System frontend communicates with. You can toggle between your local server and your deployed Render cloud server dynamically.
          </p>

          {/* Quick presets row */}
          <div className="form-group" style={{ marginBottom: '25px' }}>
            <span className="form-label">Connection Presets</span>
            <div className="api-presets-row">
              {/* Local Presets */}
              <button 
                type="button"
                className={`preset-card-btn ${currentUrl === LOCAL_DEFAULT ? 'active' : ''}`}
                onClick={() => {
                  setCustomUrlInput(LOCAL_DEFAULT);
                  handleTestAndSave(LOCAL_DEFAULT);
                }}
                disabled={testing}
              >
                <span className="preset-label">
                  <Terminal size={14} className="text-secondary" />
                  Local Development
                </span>
                <span className="preset-url">{LOCAL_DEFAULT}</span>
              </button>

              {/* Render Presets */}
              <button 
                type="button"
                className={`preset-card-btn ${currentUrl.includes('render.com') ? 'active' : ''}`}
                onClick={() => {
                  setCustomUrlInput(RENDER_DEFAULT);
                  handleTestAndSave(RENDER_DEFAULT);
                }}
                disabled={testing}
              >
                <span className="preset-label">
                  <Wifi size={14} className="text-accent" />
                  Render Cloud Server
                </span>
                <span className="preset-url">{RENDER_DEFAULT}</span>
              </button>
            </div>
          </div>

          {/* Custom url input */}
          <div className="form-group">
            <label className="form-label" htmlFor="custom-api-url">Custom Backend API URL</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                id="custom-api-url"
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
                placeholder="https://your-backend-app.onrender.com"
                className="form-input"
                disabled={testing}
              />
              <button 
                type="button" 
                className="btn btn-primary"
                style={{ whiteSpace: 'nowrap', minWidth: '130px' }}
                onClick={() => handleTestAndSave(customUrlInput)}
                disabled={testing}
              >
                {testing ? 'Testing...' : 'Test & Save'}
              </button>
            </div>
          </div>

          {/* Connection Test Diagnostic Display */}
          {testResult && (
            <div 
              className="glass-panel animate-fade-in" 
              style={{ 
                padding: '16px', 
                marginTop: '20px',
                border: `1px solid ${testResult.online ? 'var(--color-success-glow)' : 'var(--color-danger-glow)'}`,
                background: testResult.online ? 'hsla(142, 72%, 43%, 0.05)' : 'hsla(350, 89%, 60%, 0.05)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                {testResult.online ? (
                  <Wifi className="text-success" size={20} />
                ) : (
                  <WifiOff className="text-danger" size={20} />
                )}
                <h4 style={{ fontSize: '0.9rem', color: testResult.online ? 'var(--color-success)' : 'var(--color-danger)' }}>
                  {testResult.online ? 'Connection Verified' : 'Ping Diagnostic Failed'}
                </h4>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{testResult.message}</p>
              {testResult.online && (
                <div style={{ display: 'flex', gap: '14px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>Latency: <strong style={{ color: 'var(--text-primary)' }}>{testResult.responseTime}ms</strong></span>
                  <span>CORS Support: <strong style={{ color: 'var(--color-success)' }}>Active</strong></span>
                </div>
              )}
            </div>
          )}

          {/* Reset button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '25px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <button className="btn btn-secondary" onClick={handleReset} style={{ fontSize: '0.8rem' }}>
              Restore Defaults
            </button>
          </div>
        </div>

        {/* System Diagnostics Info */}
        <div className="glass-panel health-diagnostic-panel">
          <h3 style={{ fontSize: '0.95rem', marginBottom: '12px', display: 'flex', alignContent: 'center', gap: '8px' }}>
            <Settings size={16} className="text-secondary" />
            Connectivity Diagnostics
          </h3>
          <div className="diagnostic-row">
            <span className="diagnostic-label">Active Connection Port</span>
            <span className="diagnostic-value text-secondary">
              {currentUrl.split(':').pop().replace(/\//g, '') || '80 / 443'}
            </span>
          </div>
          <div className="diagnostic-row">
            <span className="diagnostic-label">Local Host Ping Check</span>
            <span className="diagnostic-value">{serverStatus.online ? 'Operational' : 'Unavailable'}</span>
          </div>
          <div className="diagnostic-row">
            <span className="diagnostic-label">Secure Authentication Token</span>
            <span className="diagnostic-value text-muted">None Required (CORS Allowed)</span>
          </div>
        </div>
      </div>

      {/* Right Column: SQL & Database Guide */}
      <div>
        <div className="glass-panel guide-card-area" style={{ border: '1px solid hsla(263, 90%, 65%, 0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Database size={22} className="text-accent" />
            <h2 style={{ fontSize: '1.2rem' }}>PostgreSQL Cloud Setup</h2>
          </div>

          <div className="guide-step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Create Patients Table</h3>
              <p>Since your Spring Boot JDBC queries insert records into a SQL table named <strong>patients</strong>, the table structure must exist in your PostgreSQL cloud database. You can execute the script below in your database client:</p>
              
              <div style={{ position: 'relative' }}>
                <pre className="code-block-snippet">{SQL_SCRIPT}</pre>
                <button 
                  type="button" 
                  onClick={copySqlToClipboard}
                  style={{ 
                    position: 'absolute', 
                    right: '6px', 
                    top: '14px', 
                    background: copiedSql ? 'var(--color-success-glow)' : 'hsla(223, 47%, 16%, 0.7)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 'var(--radius-sm)', 
                    padding: '4px',
                    cursor: 'pointer',
                    color: copiedSql ? 'var(--color-success)' : '#fff'
                  }}
                  title="Copy SQL script"
                >
                  {copiedSql ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>
            </div>
          </div>

          <div className="guide-step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>Spring Boot Config</h3>
              <p>Verify that your Render environment contains the necessary environment variables for the database connections:</p>
              <div className="code-block-snippet" style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', padding: '10px' }}>
                • <strong>SPRING_DATASOURCE_URL</strong><br />
                • <strong>SPRING_DATASOURCE_USERNAME</strong><br />
                • <strong>SPRING_DATASOURCE_PASSWORD</strong>
              </div>
            </div>
          </div>

          <div className="guide-step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Enable CORS Context</h3>
              <p>Your backend controllers are already configured with the cross-origin notation: <strong>@CrossOrigin(origins = "*")</strong>. This perfectly enables Vercel and localhost requests without origin barriers!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
