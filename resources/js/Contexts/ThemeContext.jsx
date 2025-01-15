import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

const PRIME_THEMES = {
    // Lara Temaları
    'lara-light-blue': {
        name: 'lara-light-blue',
        colorScheme: 'light',
        label: 'Lara Açık Mavi',
        switchable: true,
        switchTo: 'lara-dark-blue'
    },
    'lara-dark-blue': {
        name: 'lara-dark-blue',
        colorScheme: 'dark',
        label: 'Lara Koyu Mavi',
        switchable: true,
        switchTo: 'lara-light-blue'
    },
    'lara-light-indigo': {
        name: 'lara-light-indigo',
        colorScheme: 'light',
        label: 'Lara Açık İndigo',
        switchable: true,
        switchTo: 'lara-dark-indigo'
    },
    'lara-dark-indigo': {
        name: 'lara-dark-indigo',
        colorScheme: 'dark',
        label: 'Lara Koyu İndigo',
        switchable: true,
        switchTo: 'lara-light-indigo'
    },
    'lara-light-purple': {
        name: 'lara-light-purple',
        colorScheme: 'light',
        label: 'Lara Açık Mor',
        switchable: true,
        switchTo: 'lara-dark-purple'
    },
    'lara-dark-purple': {
        name: 'lara-dark-purple',
        colorScheme: 'dark',
        label: 'Lara Koyu Mor',
        switchable: true,
        switchTo: 'lara-light-purple'
    },
    'lara-light-teal': {
        name: 'lara-light-teal',
        colorScheme: 'light',
        label: 'Lara Açık Turkuaz',
        switchable: true,
        switchTo: 'lara-dark-teal'
    },
    'lara-dark-teal': {
        name: 'lara-dark-teal',
        colorScheme: 'dark',
        label: 'Lara Koyu Turkuaz',
        switchable: true,
        switchTo: 'lara-light-teal'
    },
    'lara-light-green': {
        name: 'lara-light-green',
        colorScheme: 'light',
        label: 'Lara Açık Yeşil',
        switchable: true,
        switchTo: 'lara-dark-green'
    },
    'lara-dark-green': {
        name: 'lara-dark-green',
        colorScheme: 'dark',
        label: 'Lara Koyu Yeşil',
        switchable: true,
        switchTo: 'lara-light-green'
    },
    'lara-light-amber': {
        name: 'lara-light-amber',
        colorScheme: 'light',
        label: 'Lara Açık Amber',
        switchable: true,
        switchTo: 'lara-dark-amber'
    },
    'lara-dark-amber': {
        name: 'lara-dark-amber',
        colorScheme: 'dark',
        label: 'Lara Koyu Amber',
        switchable: true,
        switchTo: 'lara-light-amber'
    },
    'lara-light-cyan': {
        name: 'lara-light-cyan',
        colorScheme: 'light',
        label: 'Lara Açık Camgöbeği',
        switchable: true,
        switchTo: 'lara-dark-cyan'
    },
    'lara-dark-cyan': {
        name: 'lara-dark-cyan',
        colorScheme: 'dark',
        label: 'Lara Koyu Camgöbeği',
        switchable: true,
        switchTo: 'lara-light-cyan'
    },
    'lara-light-pink': {
        name: 'lara-light-pink',
        colorScheme: 'light',
        label: 'Lara Açık Pembe',
        switchable: true,
        switchTo: 'lara-dark-pink'
    },
    'lara-dark-pink': {
        name: 'lara-dark-pink',
        colorScheme: 'dark',
        label: 'Lara Koyu Pembe',
        switchable: true,
        switchTo: 'lara-light-pink'
    },

    // Arya Temaları (Sadece Koyu)
    'arya-blue': {
        name: 'arya-blue',
        colorScheme: 'dark',
        label: 'Arya Mavi',
        switchable: false
    },
    'arya-green': {
        name: 'arya-green',
        colorScheme: 'dark',
        label: 'Arya Yeşil',
        switchable: false
    },
    'arya-orange': {
        name: 'arya-orange',
        colorScheme: 'dark',
        label: 'Arya Turuncu',
        switchable: false
    },
    'arya-purple': {
        name: 'arya-purple',
        colorScheme: 'dark',
        label: 'Arya Mor',
        switchable: false
    },

    // Saga Temaları (Sadece Açık)
    'saga-blue': {
        name: 'saga-blue',
        colorScheme: 'light',
        label: 'Saga Mavi',
        switchable: false
    },
    'saga-green': {
        name: 'saga-green',
        colorScheme: 'light',
        label: 'Saga Yeşil',
        switchable: false
    },
    'saga-orange': {
        name: 'saga-orange',
        colorScheme: 'light',
        label: 'Saga Turuncu',
        switchable: false
    },
    'saga-purple': {
        name: 'saga-purple',
        colorScheme: 'light',
        label: 'Saga Mor',
        switchable: false
    },

    // Vela Temaları (Sadece Koyu)
    'vela-blue': {
        name: 'vela-blue',
        colorScheme: 'dark',
        label: 'Vela Mavi',
        switchable: false
    },
    'vela-green': {
        name: 'vela-green',
        colorScheme: 'dark',
        label: 'Vela Yeşil',
        switchable: false
    },
    'vela-orange': {
        name: 'vela-orange',
        colorScheme: 'dark',
        label: 'Vela Turuncu',
        switchable: false
    },
    'vela-purple': {
        name: 'vela-purple',
        colorScheme: 'dark',
        label: 'Vela Mor',
        switchable: false
    },

    // Material Design Temaları
    'md-light-indigo': {
        name: 'md-light-indigo',
        colorScheme: 'light',
        label: 'MD Açık İndigo',
        switchable: true,
        switchTo: 'md-dark-indigo'
    },
    'md-dark-indigo': {
        name: 'md-dark-indigo',
        colorScheme: 'dark',
        label: 'MD Koyu İndigo',
        switchable: true,
        switchTo: 'md-light-indigo'
    },
    'md-light-deeppurple': {
        name: 'md-light-deeppurple',
        colorScheme: 'light',
        label: 'MD Açık Koyu Mor',
        switchable: true,
        switchTo: 'md-dark-deeppurple'
    },
    'md-dark-deeppurple': {
        name: 'md-dark-deeppurple',
        colorScheme: 'dark',
        label: 'MD Koyu Mor',
        switchable: true,
        switchTo: 'md-light-deeppurple'
    },

    // Material Design Compact Temaları
    'mdc-light-indigo': {
        name: 'mdc-light-indigo',
        colorScheme: 'light',
        label: 'MDC Açık İndigo',
        switchable: true,
        switchTo: 'mdc-dark-indigo'
    },
    'mdc-dark-indigo': {
        name: 'mdc-dark-indigo',
        colorScheme: 'dark',
        label: 'MDC Koyu İndigo',
        switchable: true,
        switchTo: 'mdc-light-indigo'
    },
    'mdc-light-deeppurple': {
        name: 'mdc-light-deeppurple',
        colorScheme: 'light',
        label: 'MDC Açık Koyu Mor',
        switchable: true,
        switchTo: 'mdc-dark-deeppurple'
    },
    'mdc-dark-deeppurple': {
        name: 'mdc-dark-deeppurple',
        colorScheme: 'dark',
        label: 'MDC Koyu Mor',
        switchable: true,
        switchTo: 'mdc-light-deeppurple'
    },

    // Bootstrap Temaları
    'bootstrap4-light-blue': {
        name: 'bootstrap4-light-blue',
        colorScheme: 'light',
        label: 'Bootstrap 4 Açık Mavi',
        switchable: true,
        switchTo: 'bootstrap4-dark-blue'
    },
    'bootstrap4-dark-blue': {
        name: 'bootstrap4-dark-blue',
        colorScheme: 'dark',
        label: 'Bootstrap 4 Koyu Mavi',
        switchable: true,
        switchTo: 'bootstrap4-light-blue'
    },
    'bootstrap4-light-purple': {
        name: 'bootstrap4-light-purple',
        colorScheme: 'light',
        label: 'Bootstrap 4 Açık Mor',
        switchable: true,
        switchTo: 'bootstrap4-dark-purple'
    },
    'bootstrap4-dark-purple': {
        name: 'bootstrap4-dark-purple',
        colorScheme: 'dark',
        label: 'Bootstrap 4 Koyu Mor',
        switchable: true,
        switchTo: 'bootstrap4-light-purple'
    },

    // Luna Temaları (Sadece Koyu)
    'luna-amber': {
        name: 'luna-amber',
        colorScheme: 'dark',
        label: 'Luna Amber',
        switchable: false
    },
    'luna-blue': {
        name: 'luna-blue',
        colorScheme: 'dark',
        label: 'Luna Mavi',
        switchable: false
    },
    'luna-green': {
        name: 'luna-green',
        colorScheme: 'dark',
        label: 'Luna Yeşil',
        switchable: false
    },
    'luna-pink': {
        name: 'luna-pink',
        colorScheme: 'dark',
        label: 'Luna Pembe',
        switchable: false
    },

    // Soho Temaları
    'soho-light': {
        name: 'soho-light',
        colorScheme: 'light',
        label: 'Soho Açık',
        switchable: true,
        switchTo: 'soho-dark'
    },
    'soho-dark': {
        name: 'soho-dark',
        colorScheme: 'dark',
        label: 'Soho Koyu',
        switchable: true,
        switchTo: 'soho-light'
    },

    // Viva Temaları
    'viva-light': {
        name: 'viva-light',
        colorScheme: 'light',
        label: 'Viva Açık',
        switchable: true,
        switchTo: 'viva-dark'
    },
    'viva-dark': {
        name: 'viva-dark',
        colorScheme: 'dark',
        label: 'Viva Koyu',
        switchable: true,
        switchTo: 'viva-light'
    },

    // Diğer Temalar (Değiştirilemez)
    'nova': {
        name: 'nova',
        colorScheme: 'light',
        label: 'Nova',
        switchable: false
    },
    'nova-alt': {
        name: 'nova-alt',
        colorScheme: 'light',
        label: 'Nova Alt',
        switchable: false
    },
    'nova-accent': {
        name: 'nova-accent',
        colorScheme: 'light',
        label: 'Nova Accent',
        switchable: false
    },
    'nano': {
        name: 'nano',
        colorScheme: 'light',
        label: 'Nano',
        switchable: false
    },
    'mira': {
        name: 'mira',
        colorScheme: 'light',
        label: 'Mira',
        switchable: false
    },
    'fluent-light': {
        name: 'fluent-light',
        colorScheme: 'light',
        label: 'Fluent Light',
        switchable: false
    },
    'rhea': {
        name: 'rhea',
        colorScheme: 'light',
        label: 'Rhea',
        switchable: false
    },
    'tailwind-light': {
        name: 'tailwind-light',
        colorScheme: 'light',
        label: 'Tailwind Light',
        switchable: false
    }
};

const THEME_CATEGORIES = {
    lara: {
        label: 'Lara',
        description: 'Modern ve özelleştirilebilir tema ailesi',
        themes: Object.keys(PRIME_THEMES).filter(key => key.startsWith('lara-'))
    },
    material: {
        label: 'Material Design',
        description: 'Google Material Design prensipleri',
        themes: [
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('md-')),
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('mdc-'))
        ]
    },
    bootstrap: {
        label: 'Bootstrap',
        description: 'Bootstrap 4 tasarım sistemi',
        themes: Object.keys(PRIME_THEMES).filter(key => key.startsWith('bootstrap4-'))
    },
    premium: {
        label: 'Premium',
        description: 'Özel tasarlanmış premium temalar',
        themes: [
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('soho-')),
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('viva-'))
        ]
    },
    dark: {
        label: 'Koyu Temalar',
        description: 'Özel koyu tema koleksiyonu',
        themes: [
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('arya-')),
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('luna-')),
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('vela-'))
        ]
    },
    light: {
        label: 'Açık Temalar',
        description: 'Özel açık tema koleksiyonu',
        themes: [
            ...Object.keys(PRIME_THEMES).filter(key => key.startsWith('saga-')),
            'nova', 'nova-alt', 'nova-accent', 'nano', 'mira',
            'fluent-light', 'rhea', 'tailwind-light'
        ]
    }
};

export function ThemeProvider({ children }) {
    const [currentTheme, setCurrentTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            const savedTheme = localStorage.getItem('theme-name');
            if (savedTheme) {
                return PRIME_THEMES[savedTheme];
            }
            
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            return PRIME_THEMES[prefersDark ? 'lara-dark-purple' : 'lara-light-purple'];
        }
        return PRIME_THEMES['lara-light-purple'];
    });

    // Mevcut temanın kategorisini bul
    const getCurrentCategory = () => {
        return Object.keys(THEME_CATEGORIES).find(category => 
            THEME_CATEGORIES[category].themes.includes(currentTheme.name)
        ) || 'lara';
    };

    useEffect(() => {
        // Tailwind dark mode
        const root = window.document.documentElement;
        if (currentTheme.colorScheme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme-name', currentTheme.name);

        // PrimeReact theme
        const linkId = 'prime-theme-css';
        let link = document.getElementById(linkId);
        
        if (!link) {
            link = document.createElement('link');
            link.id = linkId;
            link.rel = 'stylesheet';
            document.head.appendChild(link);
        }
        
        link.href = `/themes/${currentTheme.name}/theme.css`;
    }, [currentTheme]);

    const setTheme = (themeName) => {
        const newTheme = PRIME_THEMES[themeName];
        if (newTheme) {
            setCurrentTheme(newTheme);
        }
    };

    const toggleTheme = () => {
        if (currentTheme.switchable && currentTheme.switchTo) {
            setTheme(currentTheme.switchTo);
        }
    };

    return (
        <ThemeContext.Provider value={{ 
            isDark: currentTheme.colorScheme === 'dark', 
            toggleTheme, 
            currentTheme,
            setTheme,
            themes: PRIME_THEMES,
            categories: THEME_CATEGORIES,
            currentCategory: getCurrentCategory()
        }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
} 