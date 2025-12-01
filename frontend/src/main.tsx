import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './index.css';
import { queryClient } from './store/queryClient';
import { AuthProvider } from './hooks/useAuth';
import { registerServiceWorker } from './pwa';

// Inject critical CSS to force scrolling
const injectScrollCSS = () => {
  const styleId = 'force-scroll-css';
  if (document.getElementById(styleId)) return;
  
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    html, body {
      position: static !important;
      overflow-x: hidden !important;
      overflow-y: scroll !important;
      height: auto !important;
      min-height: 100vh !important;
      touch-action: pan-y pan-x pinch-zoom !important;
      overscroll-behavior: none !important;
      -webkit-overflow-scrolling: touch !important;
    }
    body[style*="position: fixed"],
    body[style*="overflow: hidden"] {
      position: static !important;
      overflow-y: scroll !important;
    }
    html[style*="overflow: hidden"] {
      overflow-y: scroll !important;
    }
    /* Ensure bottom navbar is always visible and fixed */
    nav[class*="fixed"][class*="bottom-0"] {
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      z-index: 9999 !important;
    }
  `;
  document.head.appendChild(style);
};

// Global fix to ensure scrolling is always enabled
const ensureScrollEnabled = () => {
  const body = document.body;
  const html = document.documentElement;
  
  // Inject CSS first
  injectScrollCSS();
  
  // Force remove any fixed positioning (but keep navbar fixed)
  const navbar = document.querySelector('nav[class*="fixed"][class*="bottom-0"]') as HTMLElement;
  if (navbar) {
    navbar.style.setProperty('position', 'fixed', 'important');
    navbar.style.setProperty('bottom', '0', 'important');
    navbar.style.setProperty('z-index', '9999', 'important');
  }
  
  body.style.setProperty('position', 'static', 'important');
  body.style.removeProperty('top');
  body.style.removeProperty('left');
  body.style.removeProperty('width');
  body.style.removeProperty('height');
  
  // Force enable overflow
  body.style.setProperty('overflow', 'auto', 'important');
  body.style.setProperty('overflow-y', 'scroll', 'important');
  body.style.setProperty('overflow-x', 'hidden', 'important');
  
  html.style.setProperty('overflow', 'auto', 'important');
  html.style.setProperty('overflow-y', 'scroll', 'important');
  html.style.setProperty('overflow-x', 'hidden', 'important');
  
  // Force enable touch-action
  body.style.setProperty('touch-action', 'pan-y pan-x pinch-zoom', 'important');
  html.style.setProperty('touch-action', 'pan-y pan-x pinch-zoom', 'important');
  
  // Remove overscroll-behavior
  body.style.setProperty('overscroll-behavior', 'none', 'important');
  html.style.setProperty('overscroll-behavior', 'none', 'important');
  
  // Ensure body has proper height
  if (body.offsetHeight < window.innerHeight) {
    body.style.setProperty('min-height', '100vh', 'important');
  }
};

// Use MutationObserver to watch for style changes
const setupScrollWatcher = () => {
  const body = document.body;
  const html = document.documentElement;
  
  // Watch for attribute changes (style changes)
  const observer = new MutationObserver((mutations) => {
    let shouldFix = false;
    
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
        const target = mutation.target as HTMLElement;
        if (target === body || target === html) {
          // Check if scroll is locked
          if (
            target.style.position === 'fixed' ||
            target.style.overflow === 'hidden' ||
            target.style.overflowY === 'hidden'
          ) {
            shouldFix = true;
          }
        }
      }
    });
    
    if (shouldFix) {
      // Only fix if no modal is open (check for modal elements)
      const hasOpenModal = document.querySelector('[role="dialog"], .modal, [data-modal]');
      if (!hasOpenModal) {
        ensureScrollEnabled();
      }
    }
  });
  
  // Observe body and html for style changes
  observer.observe(body, {
    attributes: true,
    attributeFilter: ['style']
  });
  
  observer.observe(html, {
    attributes: true,
    attributeFilter: ['style']
  });
  
  return observer;
};

// Run on load
if (typeof window !== 'undefined') {
  // Run immediately
  ensureScrollEnabled();
  
  // Setup MutationObserver
  let observer: MutationObserver | null = null;
  
  const initWatcher = () => {
    if (observer) observer.disconnect();
    observer = setupScrollWatcher();
  };
  
  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ensureScrollEnabled();
      initWatcher();
    });
  } else {
    initWatcher();
  }
  
  // Run after page load
  window.addEventListener('load', () => {
    ensureScrollEnabled();
    initWatcher();
  });
  
  // Run periodically to catch any issues (every 2000ms - less aggressive for performance)
  setInterval(ensureScrollEnabled, 2000);
  
  // Run on focus to catch issues when returning to tab
  window.addEventListener('focus', ensureScrollEnabled);
  
  // Run on visibility change
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      ensureScrollEnabled();
    }
  });
  
  // Run on route change (for SPA)
  window.addEventListener('popstate', ensureScrollEnabled);
}

registerServiceWorker();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
