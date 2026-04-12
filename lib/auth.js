export function getAdminToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('admin_token');
}

export function getCustomerToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('customer_token');
}

export function adminFetch(url, options = {}) {
  const token = getAdminToken();
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
}

export function customerFetch(url, options = {}) {
  const token = getCustomerToken();
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
}

export function adminLogout() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('admin_token');
  window.location.href = '/admin/login';
}

export function customerLogout() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('customer_token');
  localStorage.removeItem('customer_user');
  window.location.href = '/account/login';
}
