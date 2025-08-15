
import axios, { AxiosError } from 'axios';
import { getCookie } from './csrf'
import { 
  MachineAllocation,
  Machine,
  OperatorMaster,
  MachineAllocationRequest
} from './types';

const API_BASE_URL = 'http://127.0.0.1:8000';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth tokens if needed
apiClient.interceptors.request.use(config => {
  // const token = localStorage.getItem('authToken');
  // if (token) {
  //   config.headers.Authorization = `Bearer ${token}`;
  // }
  return config;
});

// Helper function to handle errors
const handleApiError = (error: AxiosError) => {
  if (error.response) {
    // Server responded with a status code outside 2xx
    console.error('API Error Response:', {
      status: error.response.status,
      data: error.response.data,
      headers: error.response.headers,
    });
    throw new Error(
      `Request failed with status ${error.response.status}: ${JSON.stringify(error.response.data)}`
    );
  } else if (error.request) {
    // Request was made but no response received
    console.error('API No Response:', error.request);
    throw new Error('No response received from server');
  } else {
    // Something happened in setting up the request
    console.error('API Request Setup Error:', error.message);
    throw new Error(`Request setup error: ${error.message}`);
  }
};

// Machine endpoints
export const fetchMachines = async (): Promise<Machine[]> => {
  try {
    const response = await apiClient.get('/machines/');
    if (!Array.isArray(response.data)) {
      console.error('Invalid machines data format:', response.data);
      throw new Error('Invalid data format received from server');
    }
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

export const createMachine = async (data: FormData): Promise<Machine> => {
  // Log form data
  for (const [key, value] of data.entries()) {
    console.log(`${key}:`, value);
  }

  const csrfToken = getCookie('csrftoken');

  try {
    const response = await apiClient.post('/machines/', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'X-CSRFToken': csrfToken || '',
      },
      withCredentials: true, // important to include cookies
    });
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
}
};

export const updateMachine = async (id: number, data: FormData): Promise<Machine> => {
  try {
    const response = await apiClient.put(`/machines/${id}/`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

export const deleteMachine = async (id: number): Promise<void> => {
  try {
    await apiClient.delete(`/machines/${id}/`);
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

// Machine Allocation endpoints
export const fetchMachineAllocations = async (): Promise<MachineAllocation[]> => {
  try {
    const response = await apiClient.get('/machine-allocations/');
    if (!Array.isArray(response.data)) {
      console.error('Invalid allocations data format:', response.data);
      throw new Error('Invalid data format received from server');
    }
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

export const createMachineAllocation = async (
  data: MachineAllocationRequest
): Promise<MachineAllocation> => {
  try {
    const response = await apiClient.post('/machine-allocations/', data);
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

export const updateMachineAllocation = async (
  id: number, 
  data: MachineAllocationRequest
): Promise<MachineAllocation> => {
  try {
    const response = await apiClient.put(`/machine-allocations/${id}/`, data);
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

export const deleteMachineAllocation = async (id: number): Promise<void> => {
  try {
    await apiClient.delete(`/machine-allocations/${id}/`);
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

// Employee endpoints
export const fetchEmployees = async (): Promise<OperatorMaster[]> => {
  try {
    const response = await apiClient.get('/employees/');
    if (!Array.isArray(response.data)) {
      console.error('Invalid employees data format:', response.data);
      throw new Error('Invalid data format received from server');
    }
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

// Employee Machine Allocation endpoints
export const fetchEmployeeMachineAllocations = async (): Promise<MachineAllocation[]> => {
  try {
    const response = await apiClient.get('/employees-machine-allocations/');
    if (!Array.isArray(response.data)) {
      console.error('Invalid employee allocations data format:', response.data);
      throw new Error('Invalid data format received from server');
    }
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError);
  }
};

export const createEmployeeMachineAllocation = async (data: Partial<MachineAllocation>): Promise<MachineAllocation> => {
  const response = await axios.post(`${API_BASE_URL}/employees-machine-allocations/`, data);
  return response.data;
};

export const updateEmployeeMachineAllocation = async (id: number, data: Partial<MachineAllocation>): Promise<MachineAllocation> => {
  const response = await axios.put(`${API_BASE_URL}/employees-machine-allocations/${id}/`, data);
  return response.data;
};

export const deleteEmployeeMachineAllocation = async (id: number): Promise<void> => {
  await axios.delete(`${API_BASE_URL}/employees-machine-allocations/${id}/`);
};