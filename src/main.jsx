import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Keep content visible by default; mark JS as active for optional enhancements.
document.documentElement.classList.add('js');
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
