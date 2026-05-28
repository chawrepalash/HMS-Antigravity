// API Base URL config switcher
const DEFAULT_LOCAL_URL = 'http://localhost:8086';
const DEFAULT_RENDER_URL = 'https://hospital-mangement-system.onrender.com'; // Placeholder standard Render path

/**
 * Retrieves the currently saved backend URL from localStorage,
 * falling back to the Vite env variable or the local default.
 */
export const getBackendUrl = () => {
  const savedUrl = localStorage.getItem('hms_backend_url');
  if (savedUrl) return savedUrl;
  
  // Return env variable or fallback
  return import.meta.env.VITE_API_BASE_URL || DEFAULT_LOCAL_URL;
};

/**
 * Saves a new backend URL to localStorage so that the app immediately
 * uses the new server target for all requests.
 */
export const setBackendUrl = (url) => {
  if (!url) return;
  // Clean up trailing slash if any
  const cleanedUrl = url.replace(/\/$/, '');
  localStorage.setItem('hms_backend_url', cleanedUrl);
  return cleanedUrl;
};

/**
 * Resets the backend URL to local default.
 */
export const resetBackendUrl = () => {
  localStorage.removeItem('hms_backend_url');
  return getBackendUrl();
};

/**
 * Perform a quick health check ping to verify if the server is reachable.
 */
export const checkHealth = async (customUrl = null) => {
  const url = customUrl ? customUrl.replace(/\/$/, '') : getBackendUrl();
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout
    
    const response = await fetch(`${url}/`, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const text = await response.text();
      return {
        online: true,
        responseTime: Date.now() - startTime,
        message: text || 'Server is active!',
      };
    }
    
    return {
      online: false,
      message: `HTTP Error: ${response.status}`,
    };
  } catch (error) {
    return {
      online: false,
      message: error.name === 'AbortError' ? 'Connection Timeout' : 'Backend is Offline / CORS issue',
    };
  }
};

/**
 * Fetches all admitted patients from the Spring Boot database.
 */
export const getAllPatients = async () => {
  const baseUrl = getBackendUrl();
  
  try {
    const response = await fetch(`${baseUrl}/api/patients/all`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch patients. HTTP status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error (getAllPatients):', error);
    throw error;
  }
};

/**
 * Admits a new patient into the Spring Boot database.
 * @param {Object} patient - { id, name, mobile, disease, ward }
 */
export const admitPatient = async (patient) => {
  const baseUrl = getBackendUrl();
  
  try {
    const response = await fetch(`${baseUrl}/api/patients/admit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: parseInt(patient.id),
        name: patient.name,
        mobile: patient.mobile,
        disease: patient.disease,
        ward: patient.ward,
      }),
    });
    
    // The backend PatientController returns plain text, not JSON
    const textResult = await response.text();
    
    if (!response.ok) {
      throw new Error(textResult || `Failed to admit patient. HTTP status: ${response.status}`);
    }
    
    return {
      success: !textResult.toLowerCase().includes('backend error'),
      message: textResult,
    };
  } catch (error) {
    console.error('API Error (admitPatient):', error);
    throw error;
  }
};
