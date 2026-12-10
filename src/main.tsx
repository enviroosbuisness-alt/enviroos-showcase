import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/noto-sans-devanagari';
import '@fontsource-variable/noto-sans-telugu';
import '@fontsource-variable/noto-sans-kannada';
import '@fontsource-variable/noto-sans-bengali';
import '@fontsource-variable/noto-sans-tamil';
import '@fontsource-variable/noto-sans-gujarati';
import { DemoApp } from './showcase/DemoApp';
import './styles/app.css';

createRoot(document.getElementById('root')!).render(<StrictMode><DemoApp /></StrictMode>);
