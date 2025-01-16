import './bootstrap';
import '../css/app.css';

import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { ThemeProvider } from './Contexts/ThemeContext';
import { SidebarProvider } from './Contexts/SidebarContext';
import { PrimeReactProvider } from 'primereact/api';
import { Toaster } from 'react-hot-toast';
import 'primeicons/primeicons.css';
const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
import AppLayout from './Layouts/AppLayout';
createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob('./Pages/**/*.jsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(
            <ThemeProvider>
                <SidebarProvider>
                    <PrimeReactProvider value={{ locale: 'tr' }}>
                        <AppLayout>
                            <App {...props} />
                        </AppLayout>
                        <Toaster 
                            position="bottom-right"
                            toastOptions={{
                                // Varsayılan toast ayarları
                                duration: 3000,
                                style: {
                                    borderRadius: '10px',
                                    padding: '16px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                                },
                            }}
                        />
                    </PrimeReactProvider>
                </SidebarProvider>
            </ThemeProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});
