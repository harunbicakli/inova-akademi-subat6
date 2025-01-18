import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useTheme } from '@/Contexts/ThemeContext';
import { useSidebar } from '@/Contexts/SidebarContext';
import Navbar from '@/Components/Navbar';
import Topbar from '@/Components/Topbar';
import { motion } from 'framer-motion';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { toast } from 'react-hot-toast';

export default function MainLayout({ children,coloredBg=false }) {
    const { flash } = usePage().props;
    const { isDark } = useTheme();
    const { isSidebarOpen } = useSidebar();

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    return (
        <div className={`min-h-screen ${isDark ? 'bg-[#1a1f2c]' : 'bg-gray-100'}`}>
            <ConfirmDialog />
            
            {/* Navbar */}
            <Navbar />

            {/* Main Content */}
            <div className={`transition-all duration-300 ${isSidebarOpen ? 'md:pl-64' : 'pl-0'}`}>
                {/* Topbar */}
                <Topbar />

                {/* Content */}
                <motion.main
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="min-h-screen pt-20 px-4 md:px-6 lg:px-8"
                >
                    <div className={`rounded-xl ${
                        coloredBg ? isDark 
                        ? 'bg-[#1e2533] p-4 md:p-6 shadow-sm' 
                        : 'bg-white p-4 md:p-6 shadow-sm'
                        : ''
                    } `}>
                        {children}
                    </div>
                </motion.main>
            </div>
        </div>
    );
} 