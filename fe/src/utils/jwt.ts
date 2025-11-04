export function decodeJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

export function getCurrentUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  const decoded = decodeJWT(token);
  return decoded;
}

export function getUserId(): string | null {
  const user = getCurrentUser();
  return user?.userId || null;
}

// Note: The JWT doesn't contain username, only userId
// You need to fetch user data from API to get username
export function getUsername(): string | null {
  // This would need to be fetched from API or stored separately
  // For now, return null
  return null;
}

