import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AdmitPatient from './pages/AdmitPatient';
import PatientDirectory from './pages/PatientDirectory';
import SettingsPage from './pages/Settings';
import { getBackendUrl, checkHealth } from './services/api';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  // Dynamic server connection status
  const [serverStatus, setServerStatus] = useState({
    online: false,
    url: getBackendUrl()
  });

  // Verify server health ping
  const triggerServerStatusCheck = async () => {
    const activeUrl = getBackendUrl();
    try {
      const status = await checkHealth(activeUrl);
      setServerStatus({
        online: status.online,
        url: activeUrl
      });
    } catch {
      setServerStatus({
        online: false,
        url: activeUrl
      });
    }
  };

  // Run health diagnostic check on mount and periodic loops (every 15 seconds)
  useEffect(() => {
    triggerServerStatusCheck();
    
    const intervalId = setInterval(() => {
      triggerServerStatusCheck();
    }, 15000); // 15 seconds health check loop

    return () => clearInterval(intervalId);
  }, []);

  // Page Routing Switch
  const renderActivePage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard 
            setCurrentPage={setCurrentPage} 
            serverStatus={serverStatus} 
          />
        );
      case 'admit':
        return (
          <AdmitPatient 
            setCurrentPage={setCurrentPage} 
            serverStatus={serverStatus} 
          />
        );
      case 'directory':
        return (
          <PatientDirectory 
            setCurrentPage={setCurrentPage} 
            serverStatus={serverStatus} 
          />
        );
      case 'settings':
        return (
          <SettingsPage 
            serverStatus={serverStatus} 
            triggerServerStatusCheck={triggerServerStatusCheck} 
          />
        );
      default:
        return (
          <Dashboard 
            setCurrentPage={setCurrentPage} 
            serverStatus={serverStatus} 
          />
        );
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        serverStatus={serverStatus}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <main className="main-content">
        {renderActivePage()}
      </main>
    </div>
  );
}

export default App;
