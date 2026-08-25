import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { HubProvider } from './context/HubContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <HubProvider>
        <App />
      </HubProvider>
    </ThemeProvider>
  </React.StrictMode>
);

