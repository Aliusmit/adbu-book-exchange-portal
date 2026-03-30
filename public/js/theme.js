// Theme Management for ADBU Books
// Handles dark/light mode toggle with smooth transitions

(function() {
  // Theme configuration
  const THEME_KEY = 'adbu-books-theme';
  const TRANSITION_DURATION = 300;
  
  // Get current theme
  function getTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) {
      return savedTheme;
    }
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }
  
  // Apply theme to document
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    
    // Update meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'dark' ? '#030712' : '#ffffff');
    }
  }
  
  // Toggle theme
  function toggleTheme() {
    const currentTheme = getTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Add transition
    document.documentElement.style.transition = `background-color ${TRANSITION_DURATION}ms, color ${TRANSITION_DURATION}ms`;
    
    applyTheme(newTheme);
    
    // Remove transition after it's done
    setTimeout(() => {
      document.documentElement.style.transition = '';
    }, TRANSITION_DURATION);
  }
  
  // Initialize theme
  function init() {
    const theme = getTheme();
    applyTheme(theme);
    
    // Listen for system theme changes
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        // Only apply if user hasn't set a preference
        if (!localStorage.getItem(THEME_KEY)) {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  }
  
  // Expose toggle function globally
  window.toggleTheme = toggleTheme;
  
  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

