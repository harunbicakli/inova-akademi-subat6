import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { useTheme } from '@/Contexts/ThemeContext';
import { useSidebar } from '@/Contexts/SidebarContext';
import { motion, AnimatePresence } from 'framer-motion';

const NavLink = memo(({ item, index, isExpanded, onToggle }) => {
    const hasSubmenu = item.submenu && item.submenu.length > 0;
    const hasActiveChild = hasSubmenu && item.submenu.some(subitem => subitem.active);

    return (
        <div>
            {!hasSubmenu ? (
                <Link 
                    href={item.href}
                    className={`flex items-center gap-2 p-2 w-full rounded-lg transition-colors ${
                        item.active
                            ? 'bg-primary/10 text-primary dark:text-primary'
                            : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                >
                    <i className={`pi ${item.icon} text-lg`}></i>
                    <span>{item.name}</span>
                </Link>
            ) : (
                <div>
                    <div
                        onClick={() => onToggle(index)}
                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                            isExpanded || item.active || hasActiveChild
                                ? 'bg-primary/10 text-primary dark:text-primary'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                    >
                        <i className={`pi ${item.icon} text-lg`}></i>
                        <span className="flex-1">{item.name}</span>
                        <i className={`pi ${isExpanded ? 'pi-chevron-down' : 'pi-chevron-right'} text-sm transition-transform`}></i>
                    </div>

                    <AnimatePresence key={`menu-${index}-${isExpanded}`}>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                key={`submenu-${index}-${isExpanded}`}
                                className="overflow-hidden ml-4"
                            >
                                {item.submenu.map((subitem, subindex) => (
                                    <Link
                                        key={subindex}
                                        href={subitem.href}
                                        className={`flex items-center gap-2 p-2 text-sm rounded-lg transition-colors ${
                                            subitem.active
                                                ? 'bg-primary/10 text-primary dark:text-primary'
                                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                                        }`}
                                    >
                                        <div className={`w-1.5 h-1.5 rounded-full ${
                                            subitem.active ? 'bg-primary' : 'bg-gray-400'
                                        }`}></div>
                                        <span>{subitem.name}</span>
                                    </Link>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
});

NavLink.displayName = 'NavLink';

export default function Navbar() {
    const { isDark } = useTheme();
    const { isSidebarOpen } = useSidebar();
    const [activeCollection, setActiveCollection] = useState('commercial');
    const [expandedMenu, setExpandedMenu] = useState(null);
    const { url } = usePage();
   
    const navigation = useMemo(() => [
        {
            name: 'Anasayfa',
            icon: 'pi-home',
            href: '/dashboard',
            active: false
        },
        {
            name: 'Yöneticiler',
            icon: 'pi-users',
            href: route('admin.admins.index'),
            active: route().current('admin.admins.*'),
            submenu: [
                { name: 'Tümünü Görüntüle', href: route('admin.admins.index'), active: route().current('admin.admins.index') },
                { name: 'Yeni Yönetici Ekle', href: route('admin.admins.create'), active: route().current('admin.admins.create') }
            ]
        },
        {
            name: 'Kurumlar',
            icon: 'pi-building',
            href: route('admin.institutions.index'),
            active: route().current('admin.institutions.*'),
            submenu: [
                { name: 'Tümünü Görüntüle', href: route('admin.institutions.index'), active: 
                    route().current('admin.institutions.index')
                 },
                { name: 'Yeni Kurum Ekle', href: route('admin.institutions.create'), active: 
                    route().current('admin.institutions.create')
                 }
            ]
        },
        {
            name: 'Öğretmenler',
            icon: 'pi-users',
            href: route('admin.teachers.index'), 
            active: route().current('admin.teachers.*'),
            submenu: [
                { name: 'Tümünü Görüntüle', href: route('admin.teachers.index'), active: route().current('admin.teachers.index') },
                { name: 'Yeni Öğretmen Ekle', href: route('admin.teachers.create'), active: route().current('admin.teachers.create') }
            ]
        },
        {
            name: 'Dersler',
            icon: 'pi-book',
            href: route('admin.lessons.index'),
            active: route().current('admin.lessons.*'),
            submenu: [
                { name: 'Tümünü Görüntüle', href: route('admin.lessons.index'), active: route().current('admin.lessons.index') },
                { name: 'Yeni Ders Ekle', href: route('admin.lessons.create'), active: route().current('admin.lessons.create') }
            ]
        },
        {
            name: 'Konular',
            icon: 'pi-briefcase',
            href: route('admin.topics.index'),
            active: route().current('admin.topics.*'),
            submenu: [
                { name: 'Tümünü Görüntüle', href: route('admin.topics.index'), active: route().current('admin.topics.index') },
                { name: 'Yeni Konu Ekle', href: route('admin.topics.create'), active: route().current('admin.topics.create') },
                { name: 'İçeri Aktar', href: route('admin.topics.import'), active: route().current('admin.topics.import') }
            ]
        },
        {
            name: 'Öğrenciler',
            icon: 'pi-user',
            href: route('admin.students.index'),
            active: route().current('admin.students.*'),
            submenu: [
                { name: 'Tümünü Görüntüle', href: route('admin.students.index'), active: route().current('admin.students.index') },
                { name: 'Yeni Öğrenci Ekle', href: route('admin.students.create'), active: route().current('admin.students.create') }
            ]
        },
        {
            name: 'Optik Formlar',
            icon: 'pi-file-arrow-up',
            href: route('admin.optical-papers.index'),
            active: route().current('admin.optical-papers.*'),
            submenu: [
                { name: 'Tümünü Görüntüle', href: route('admin.optical-papers.index'), active: route().current('admin.optical-papers.index') },
                { name: 'Yeni Optik Şeması Ekle', href: route('admin.optical-papers.create'), active: route().current('admin.optical-papers.create') }
            ]
        },
        {
            name: 'Toplu Sınavlar',
            icon: 'pi-list',
            href: route('admin.batch-exams.index'),
            active: route().current('admin.batch-exams.*'),
            submenu: [
                { name: 'Sınav Şemaları', href: route('admin.batch-exams.exams.schemas.index'), active: route().current('admin.batch-exams.exams.schemas.*') },
                { name: 'Toplu Sınavlar', href: route('admin.batch-exams.index'), active: route().current('admin.batch-exams.*') }
            ]
        },
        {
            name: 'Sistem Logları',
            icon: 'pi-cog',
            href: route('system.logs'),
            active: route().current('system.logs')
        },
        {
            name: 'Dokümanlar',
            icon: 'pi-file',
            href: route('admin.documentation.index'),
            active: route().current('admin.documentation.index')
        }
    ], []);

    useEffect(() => {
        const activeMenuIndex = navigation.findIndex(item => 
            item.active || (item.submenu && item.submenu.some(subitem => subitem.active))
        );
        if (activeMenuIndex !== -1) {
            setExpandedMenu(activeMenuIndex);
        }
    }, []);
    
    const toggleSubmenu = useCallback((index) => {
        setExpandedMenu(prev => prev === index ? null : index);
    }, []);

    return (
        <>
            <AnimatePresence mode="wait" key={`sidebar-${isSidebarOpen}`}>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ x: -300, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -300, opacity: 0 }}
                        transition={{ duration: 0.01 }}
                        className={`fixed top-0 left-0 bottom-0 w-64 bg-white dark:bg-[#1e2533] border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out ${
                            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                        } md:translate-x-0 z-40`}
                    >
                        <div className="flex flex-col h-full">
                            <div className="h-16 flex items-center gap-2 px-4 border-b border-gray-200 dark:border-gray-700">
                                <img src="https://inova.dev.furkans-space.com/img/logo/logo-light.svg" alt="Logo" className="w-8 h-8" />
                                <span className="text-lg font-semibold text-primary-500 dark:text-white">İnova Akademi</span>
                            </div>
                            <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
                                {navigation.map((item, index) => (
                                    <NavLink 
                                        key={index} 
                                        item={item} 
                                        index={index}
                                        isExpanded={expandedMenu === index}
                                        onToggle={toggleSubmenu}
                                    />
                                ))}
                            </nav>

                            <div className="mt-auto p-2 border-t border-gray-200 dark:border-gray-700">
                                <div className="text-sm text-gray-500 text-center">
                                    {new Date().getFullYear()} &copy; <span className="font-bold text-primary">İnova Akademi</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}              