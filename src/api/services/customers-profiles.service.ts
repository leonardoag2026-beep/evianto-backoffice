import axiosInstance from '../axiosInstance';

// Types for Customer Profiles (Backoffice Customers -> Profiles)
export interface CustomerAuth {
  id: number;
  uuid: string;
  email: string;
  isVerified: boolean;
  verifiedAt: string | null;
  lastLoginAt: string | null;
  loginCount: number;
  failedLoginCount: number;
  lastFailedLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  id: string; // UUID
  name: string | null;
  email: string;
  cpf: string | null;
  phone: string | null;
  profilePic: string | null;
  createdAt: string;
  updatedAt: string;
  customerAuth: CustomerAuth;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedCustomerProfilesResponse {
  data: CustomerProfile[];
  pagination: Pagination;
}

export interface ListCustomerProfilesParams {
  page?: number;
  limit?: number;
  email?: string;
  name?: string;
  cpf?: string;
}

export interface CreateCustomerProfileRequest {
  userUuid: string;
  name: string;
  cpf: string;
  phone: string;
}

export interface UpdateCustomerProfileRequest {
  name?: string;
  cpf?: string;
  phone?: string;
  profilePic?: File;
}

export const customersProfilesService = {
  // GET /backoffice/customers/profiles
  list: async (params?: ListCustomerProfilesParams): Promise<PaginatedCustomerProfilesResponse> => {
    const response = await axiosInstance.get('/backoffice/customers/profiles', { params });
    return response.data;
  },

  // POST /backoffice/customers/profiles
  create: async (data: CreateCustomerProfileRequest): Promise<CustomerProfile> => {
    const response = await axiosInstance.post('/backoffice/customers/profiles', data);
    return response.data;
  },

  // GET /backoffice/customers/profiles/{profileId}
  getById: async (profileId: string): Promise<CustomerProfile> => {
    const response = await axiosInstance.get(`/backoffice/customers/profiles/${profileId}`);
    return response.data;
  },

  // PATCH /backoffice/customers/profiles/{profileId}
  update: async (profileId: string, data: UpdateCustomerProfileRequest): Promise<CustomerProfile> => {
    const formData = new FormData();
    
    if (data.name) formData.append('name', data.name);
    if (data.cpf) formData.append('cpf', data.cpf);
    if (data.phone) formData.append('phone', data.phone);
    if (data.profilePic) formData.append('profilePic', data.profilePic);

    const response = await axiosInstance.patch(`/backoffice/customers/profiles/${profileId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // DELETE /backoffice/customers/profiles/{profileId}
  remove: async (profileId: string): Promise<{ message: string } | void> => {
    const response = await axiosInstance.delete(`/backoffice/customers/profiles/${profileId}`);
    return response.data;
  },
};

export default customersProfilesService;
