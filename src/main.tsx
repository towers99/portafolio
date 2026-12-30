import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource/jacquard-24/latin.css';
import '@fontsource/jersey-15/latin.css';
import './styles/globals.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { LanguageProvider } from './contexts/LanguageContext';
import { PreferencesProvider } from './contexts/PreferencesContext';
import { ThemeProvider } from './contexts/ThemeContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <PreferencesProvider>
          <App />
        </PreferencesProvider>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>,
);
