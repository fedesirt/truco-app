// Configuración de la API
const API_CONFIG = {
  // URL del backend en desarrollo
  development: 'http://localhost:3001/api',
  
  // URL del backend en producción (Vercel)
  production: 'https://truco-backend-blue.vercel.app/api'
};

// Determinar la URL basada en el entorno
const getApiUrl = () => {
  if (process.env.NODE_ENV === 'production') {
    return API_CONFIG.production;
  } else {
    return API_CONFIG.development;
  }
};

export const API_BASE_URL = getApiUrl();

// Para desarrollo local, puedes cambiar esto manualmente
export const CURRENT_API_URL = process.env.REACT_APP_API_URL || API_BASE_URL;
