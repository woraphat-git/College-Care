import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { StrictMode } from 'react';

// const CLIENT_ID = "180946799523-m4odm9c9adugs80dlhbkh0ovajj6lq8j.apps.googleusercontent.com"
createRoot(document.getElementById('root')!).render(
  <StrictMode>
  <BrowserRouter>
      <App /> 
    
  </BrowserRouter>,
  </StrictMode>
)
