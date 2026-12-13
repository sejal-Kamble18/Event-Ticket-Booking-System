import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import { App } from './App';
import { brand } from './config/brand';
import './styles.css';

document.title = brand.name;
document
  .querySelector('meta[name="description"]')
  ?.setAttribute('content', brand.tagline);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
