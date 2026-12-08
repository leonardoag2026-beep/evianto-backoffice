import axios from 'axios';

// Determine the base URL based on the environment
// Prefer a single VITE_BACKEND_URL configured per mode (.env.development / .env.production).
// Fallback to the legacy pair VITE_BACKEND_DEVELOPMENT_URL / VITE_BACKEND_PRODUCTION_URL.
const baseURL =
  import.meta.env.VITE_BACKEND_URL ||
  (import.meta.env.PROD
    ? import.meta.env.VITE_BACKEND_PRODUCTION_URL
    : import.meta.env.VITE_BACKEND_DEVELOPMENT_URL);

// (diagnostic console log removed)

// Create axios instance with default configuration
const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Types for interceptor functions
type RequestInterceptor = (config: any) => any | Promise<any>;
type RequestErrorInterceptor = (error: any) => any;
type ResponseInterceptor = (response: any) => any | Promise<any>;
type ResponseErrorInterceptor = (error: any) => any;

/**
 * Setup interceptors for axios instance
 * @param type - 'request' or 'response'
 * @param interceptors - Array of interceptor functions (success handler and optional error handler)
 */
function setupInterceptors(
  type: 'request',
  ...interceptors: Array<RequestInterceptor | [RequestInterceptor, RequestErrorInterceptor]>
): void;
function setupInterceptors(
  type: 'response',
  ...interceptors: Array<ResponseInterceptor | [ResponseInterceptor, ResponseErrorInterceptor]>
): void;
function setupInterceptors(
  type: 'request' | 'response',
  ...interceptors: Array<any>
): void {
  interceptors.forEach((interceptor) => {
    if (Array.isArray(interceptor)) {
      // Interceptor with error handler: [successHandler, errorHandler]
      const [successHandler, errorHandler] = interceptor;
      if (type === 'request') {
        axiosInstance.interceptors.request.use(successHandler, errorHandler);
      } else {
        axiosInstance.interceptors.response.use(successHandler, errorHandler);
      }
    } else {
      // Single interceptor function (only success handler)
      if (type === 'request') {
        axiosInstance.interceptors.request.use(interceptor);
      } else {
        axiosInstance.interceptors.response.use(interceptor);
      }
    }
  });
}

// Setup default response error interceptor
setupInterceptors(
  'response',
  [
    (response) => response,
    (error) => {
      // Handle common errors
      if (error.response) {
        // Server responded with error status
        console.error('API Error:', error.response.status, error.response.data);
        
        // Handle 401 Unauthorized
        if (error.response.status === 401) {
          // Redirect to login or refresh token
          console.log('Unauthorized - redirect to login');
        }
      } else if (error.request) {
        // Request was made but no response received
        console.error('Network Error:', error.request);
      } else {
        // Something else happened
        console.error('Error:', error.message);
      }
      
      return Promise.reject(error);
    }
  ]
);

export { setupInterceptors };
export default axiosInstance;
