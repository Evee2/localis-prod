import { clearToken, getToken } from '../utils/auth';

const API_URL = 'https://51aze361ca.execute-api.us-east-1.amazonaws.com';

const normalizeBusiness = (business) => ({
  ...business,
  id: business.id || business.businessId,
  imageUrl: business.imageUrl || business.image_url,
  socialLink: business.socialLink || business.social_link,
  services: Array.isArray(business.services) ? business.services : [],
  featured: Boolean(business.featured),
});

const normalizeBusinessesResponse = (data) => {
  const businesses = Array.isArray(data) ? data : data.businesses || data.items || [];
  return businesses.map(normalizeBusiness);
};

const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const request = async (path, options, errorMessage = 'API request failed') => {
  const response = await fetch(`${API_URL}${path}`, options);

  if (response.status === 401) {
    // Token missing/expired/rejected — clear it so the UI's auth check
    // fails on next render and the route guard sends the user back to login.
    clearToken();
    throw new Error('Your session expired. Please sign in again.');
  }

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json();
};

export async function login(username, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Sign in failed.');
  }

  return data.token;
}

export async function getBusinesses() {
  const data = await request('/businesses', undefined, 'Failed to fetch businesses');
  return normalizeBusinessesResponse(data);
}

export async function getBusinessById(id) {
  const businesses = await getBusinesses();
  return businesses.find((business) => business.id === id) || null;
}

export async function createBusiness(payload) {
  try {
    const response = await fetch(`${API_URL}/businesses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 401) {
      clearToken();
      throw new Error('Your session expired. Please sign in again.');
    }

    if (!response.ok) {
      console.error('Failed to create business', {
        status: response.status,
        statusText: response.statusText,
      });

      throw new Error('Failed to create business');
    }

    return response.json();
  } catch (error) {
    console.error('Create business request failed', error);
    throw error instanceof Error ? error : new Error('Failed to create business');
  }
}

export async function updateBusiness(id, payload) {
  const data = await request(
    `/businesses/${id}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(payload),
    },
    'Failed to update business',
  );

  return normalizeBusiness(data.business || data);
}

export async function deleteBusiness(id) {
  await request(
    `/businesses/${id}`,
    {
      method: 'DELETE',
      headers: authHeaders(),
    },
    'Failed to delete business',
  );

  return true;
}
