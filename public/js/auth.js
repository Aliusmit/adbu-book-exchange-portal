// Auth utilities for ADBU Books
// Additional authentication helper functions

// Check if user is logged in
async function checkAuth() {
  try {
    const response = await fetch('/api/session');
    const data = await response.json();
    return data;
  } catch (err) {
    console.error('Auth check error:', err);
    return { isLoggedIn: false };
  }
}

// Redirect to login if not authenticated
async function requireAuth() {
  const auth = await checkAuth();
  if (!auth.isLoggedIn) {
    window.location.href = '/login';
    return false;
  }
  return true;
}

// Redirect to dashboard if already authenticated
async function redirectIfAuth() {
  const auth = await checkAuth();
  if (auth.isLoggedIn) {
    window.location.href = '/dashboard';
    return true;
  }
  return false;
}

// Get current user
async function getCurrentUser() {
  try {
    const response = await fetch('/api/session');
    const data = await response.json();
    return data.user || null;
  } catch (err) {
    console.error('Get user error:', err);
    return null;
  }
}

// Initialize auth check on pages that need it
document.addEventListener('DOMContentLoaded', function() {
  // Add any page-specific auth initialization here
  console.log('Auth utilities loaded');
});

