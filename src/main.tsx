import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource-variable/space-mono/latin-400.css';
import { App } from './App';
import './styles.css';
import './experiences/experiences.css';
import { initializeOffline } from './experiences/offline';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
initializeOffline();
