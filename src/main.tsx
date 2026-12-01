import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { DeviceProvider } from './context/DeviceContext';
import { SmoothScrollProvider } from './context/SmoothScroll';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <DeviceProvider>
        <SmoothScrollProvider>
          <App />
        </SmoothScrollProvider>
      </DeviceProvider>
    </BrowserRouter>
  </React.StrictMode>
);
