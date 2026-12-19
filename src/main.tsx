import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { AdsAdminPage } from './components/AdsAdminPage';
import './index.css';

const isAdmin = window.location.hash === '#/admin';
createRoot(document.getElementById('root')!).render(
  isAdmin ? <AdsAdminPage /> : <App />
);
