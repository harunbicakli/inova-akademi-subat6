import { useTheme } from '@/Contexts/ThemeContext';
import { useSidebar } from '@/Contexts/SidebarContext';
import { useState, useEffect } from 'react';
import { Menu, Dialog, Transition } from '@headlessui/react';
import { Link,usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import NotificationsDropdown from './NotificationsDropdown';
import toast from 'react-hot-toast';

export default function Topbar() {
    const { isDark, toggleTheme, currentTheme, setTheme, categories, currentCategory, themes } = useTheme();
    const { isSidebarOpen, setIsSidebarOpen } = useSidebar();
    const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState(currentCategory);
    const user = usePage().props.auth.user;
    // Tema değişikliğini yönet
    const handleThemeChange = (themeName) => {
        const theme = themes[themeName];
        setTheme(themeName);
        setIsThemeModalOpen(false);
        
        toast.success(
            <div className="flex items-center gap-2">
                <span>{theme.label} teması uygulandı</span>
                <span>{theme.colorScheme === 'light' ? '☀️' : '🌙'}</span>
            </div>
        );
    };

    // Hızlı tema değişikliğini yönet
    const handleQuickThemeToggle = () => {
        toggleTheme();
        toast.success(
            <div className="flex items-center gap-2">
                <span>{isDark ? 'Açık tema' : 'Koyu tema'} aktifleştirildi</span>
                <span>{isDark ? '☀️' : '🌙'}</span>
            </div>
        );
    };

    // Modal açıldığında aktif kategoriyi güncelle
    useEffect(() => {
        if (isThemeModalOpen) {
            setActiveCategory(currentCategory);
        }
    }, [isThemeModalOpen, currentCategory]);

    return (
        <>
            {/* Mobil Overlay */}
            {isSidebarOpen && (
                <div 
                    className="md:hidden fixed inset-0 bg-black/50 z-30"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <div className={`fixed top-0 right-0 z-30 transition-all duration-300 ${
                isSidebarOpen ? 'md:left-64' : 'left-0'
            } ${isDark ? 'bg-[#1e2533] border-gray-700' : 'bg-white border-gray-200'} h-16 border-b`}>
                <div className="h-full px-4 flex items-center justify-between">
                    {/* Sol Bölüm - Sidebar Toggle */}
                    <div className="flex items-center gap-2">
                        {/* Desktop Sidebar Toggle */}
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className={`hidden md:flex p-2 rounded-lg ${
                                isDark 
                                    ? 'hover:bg-gray-800 text-gray-200' 
                                    : 'hover:bg-gray-100 text-gray-600'
                            }`}
                        >
                            <i className={`pi ${isSidebarOpen ? 'pi-angle-left' : 'pi-bars'} text-xl`}></i>
                        </button>

                        {/* Mobile Sidebar Toggle */}
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className={`md:hidden p-2 rounded-lg ${
                                isDark 
                                    ? 'hover:bg-gray-800 text-gray-200' 
                                    : 'hover:bg-gray-100 text-gray-600'
                            }`}
                        >
                            <i className={`pi ${isSidebarOpen ? 'pi-times' : 'pi-bars'} text-xl`}></i>
                        </button>
                    </div>

                    {/* Sağ Bölüm - Bildirimler ve Profil */}
                    <div className="flex items-center gap-2">
                        {/* Hızlı Tema Değiştirme */}
                        <button
                            onClick={handleQuickThemeToggle}
                            className={`p-2 rounded-lg ${
                                isDark 
                                    ? 'hover:bg-gray-800 text-gray-200' 
                                    : 'hover:bg-gray-100 text-gray-600'
                            }`}
                        >
                            <i className={`pi ${isDark ? 'pi-moon' : 'pi-sun'} text-lg`}></i>
                        </button>

                        {/* Tema Seçme Butonu */}
                        <button
                            onClick={() => setIsThemeModalOpen(true)}
                            className={`p-2 rounded-lg ${
                                isDark 
                                    ? 'hover:bg-gray-800 text-gray-200' 
                                    : 'hover:bg-gray-100 text-gray-600'
                            }`}
                        >
                            <i className="pi pi-palette text-lg"></i>
                        </button>

                        {/* Bildirimler */}
                        {/*<NotificationsDropdown /> */}

                        {/* Profil Dropdown */}
                        <Menu as="div" className="relative">
                            <Menu.Button className="flex items-center gap-3 pl-2">
                                <div className={`text-right ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    <div className="text-sm font-medium">{user.name}</div>
                                    <div className="text-xs text-gray-500">Admin</div>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                                    <img
                                        src="https://ui-avatars.com/api/?name=Furkan+Meclis&background=random"
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </Menu.Button>

                            <Menu.Items className={`absolute right-0 mt-2 w-56 rounded-lg border shadow-lg origin-top-right focus:outline-none ${
                                isDark ? 'bg-[#252d3d] border-gray-700' : 'bg-white border-gray-200'
                            }`}>
                                <div className="p-1">
                                    <Menu.Item>
                                        {({ active }) => (
                                            <Link
                                                href="/profile"
                                                className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg ${
                                                    active
                                                        ? isDark ? 'bg-gray-800' : 'bg-gray-100'
                                                        : ''
                                                }`}
                                            >
                                                <i className="pi pi-user"></i>
                                                <span>Profil</span>
                                            </Link>
                                        )}
                                    </Menu.Item>
                                    <Menu.Item>
                                        {({ active }) => (
                                            <Link
                                                href="/settings"
                                                className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg ${
                                                    active
                                                        ? isDark ? 'bg-gray-800' : 'bg-gray-100'
                                                        : ''
                                                }`}
                                            >
                                                <i className="pi pi-cog"></i>
                                                <span>Ayarlar</span>
                                            </Link>
                                        )}
                                    </Menu.Item>
                                    <div className="h-px my-1 bg-gray-200 dark:bg-gray-700"></div>
                                    <Menu.Item>
                                        {({ active }) => (
                                            <Link
                                                href={route('logout')}
                                                method="post"
                                                className={`w-full flex items-center gap-2 px-4 py-2 text-sm rounded-lg text-red-600 ${
                                                    active
                                                        ? isDark ? 'bg-gray-800' : 'bg-gray-100'
                                                        : ''
                                                }`}
                                            >
                                                <i className="pi pi-power-off"></i>
                                                <span>Çıkış Yap</span>
                                            </Link>
                                        )}
                                    </Menu.Item>
                                </div>
                            </Menu.Items>
                        </Menu>
                    </div>
                </div>
            </div>

            {/* Tema Seçme Modalı */}
            <Transition appear show={isThemeModalOpen} as={Fragment}>
                <Dialog as="div" className="relative z-50" onClose={() => setIsThemeModalOpen(false)}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black/25" />
                    </Transition.Child>

                    <div className="fixed inset-0 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4 text-center">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 scale-95"
                                enterTo="opacity-100 scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 scale-100"
                                leaveTo="opacity-0 scale-95"
                            >
                                <Dialog.Panel className={`w-full max-w-2xl transform overflow-hidden rounded-2xl ${
                                    isDark ? 'bg-[#1e2533]' : 'bg-white'
                                } p-6 text-left align-middle shadow-xl transition-all`}>
                                    <Dialog.Title
                                        as="h3"
                                        className={`text-lg font-medium leading-6 ${
                                            isDark ? 'text-white' : 'text-gray-900'
                                        }`}
                                    >
                                        Tema Seçin
                                    </Dialog.Title>

                                    {/* Tema Kategorileri */}
                                    <div className="mt-4 flex gap-2 border-b border-gray-200 dark:border-gray-700">
                                        {Object.entries(categories).map(([key, category]) => (
                                            <button
                                                key={key}
                                                onClick={() => setActiveCategory(key)}
                                                className={`px-4 py-2 text-sm font-medium rounded-t-lg -mb-px ${
                                                    activeCategory === key
                                                        ? isDark
                                                            ? 'bg-gray-800 text-white border-b-2 border-primary'
                                                            : 'bg-white text-gray-900 border-b-2 border-primary'
                                                        : isDark
                                                            ? 'text-gray-400 hover:text-gray-300'
                                                            : 'text-gray-500 hover:text-gray-700'
                                                }`}
                                            >
                                                {category.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Kategori Açıklaması */}
                                    <div className="mt-2 text-sm text-gray-500">
                                        {categories[activeCategory].description}
                                    </div>

                                    {/* Tema Listesi */}
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        {categories[activeCategory].themes.map((themeName) => {
                                            const theme = themes[themeName];
                                            return (
                                                <button
                                                    key={theme.name}
                                                    onClick={() => handleThemeChange(theme.name)}
                                                    className={`p-4 rounded-lg border ${
                                                        currentTheme.name === theme.name
                                                            ? 'border-primary ring-2 ring-primary/20'
                                                            : isDark 
                                                                ? 'border-gray-700 hover:bg-gray-800' 
                                                                : 'border-gray-200 hover:bg-gray-50'
                                                    } transition-colors`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                            {theme.label}
                                                        </div>
                                                        {theme.switchable && (
                                                            <div className="text-xs text-gray-500">
                                                                {theme.colorScheme === 'light' ? '☀️' : '🌙'}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {theme.colorScheme === 'light' ? 'Açık Tema' : 'Koyu Tema'}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </>
    );
} 