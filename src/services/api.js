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

const request = async (path, options, errorMessage = 'API request failed') => {
  const response = await fetch(`${API_URL}${path}`, options);

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json();
};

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
      },
      body: JSON.stringify(payload),
    });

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
    throw new Error('Failed to create business');
  }
}

export async function updateBusiness(id, payload) {
  const data = await request(`/businesses/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return normalizeBusiness(data.business || data);
}

export async function deleteBusiness(id) {
  await request(`/businesses/${id}`, {
    method: 'DELETE',
  });

  return true;
}
