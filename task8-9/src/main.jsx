import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import ServerApp from './ServerApp.jsx';

const isServerMode = new URLSearchParams(window.location.search).get('source') === 'server';
const Root = isServerMode ? ServerApp : App;

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <Root />
    </StrictMode>
);
