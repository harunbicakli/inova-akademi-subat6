import { Menu, Transition } from '@headlessui/react';
import { Fragment, useState, useEffect } from 'react';
import { useTheme } from '@/Contexts/ThemeContext';
import { getNotifications, markAsRead, deleteNotification } from '@/requests/notifications';
import { toast } from 'react-hot-toast';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { router } from '@inertiajs/react';

export default function NotificationsDropdown() {
    const { isDark } = useTheme();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const fetchNotifications = async () => {
        try {
            const data = await getNotifications();
            setNotifications(data);
        } catch (error) {
            toast.error('Bildirimler yüklenirken bir hata oluştu');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id = null) => {
        try {
            await markAsRead(id);
            await fetchNotifications();
            toast.success('Bildirimler okundu olarak işaretlendi');
        } catch (error) {
            toast.error('Bir hata oluştu');
        }
    };

    const handleDelete = async (id) => {
        try {
            const response = await deleteNotification(id);
            
            if (response.success) {
                setShowModal(false);
                await fetchNotifications();
                toast.success(response.message);
            } else {
                toast.error(response.message);
            }
        } catch (error) {
            console.error('Silme hatası:', error);
            toast.error(error.response?.data?.message || 'Bildirim silinirken bir hata oluştu');
        }
    };

    const handleNotificationClick = async (notification) => {
        setSelectedNotification(notification);
        setShowModal(true);
        if (!notification.read) {
            await handleMarkAsRead(notification.id);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const renderModal = () => {
        if (!selectedNotification) return null;

        const handleRouting = () => {
            const routeLink = selectedNotification.data?.route;
            if (!routeLink) return;

            if (routeLink.type === 'internal') {
                    router.visit(route(routeLink.value, routeLink.params));
                setShowModal(false);
            } else if (routeLink.type === 'external') {
                window.open(routeLink.value, '_blank');
            }
        };

        const renderRouteButton = () => {
            const routeLink = selectedNotification.data?.route;
            if (!routeLink) return null;

            if (routeLink.type === 'internal') {
                return (
                    <Button
                        icon="pi pi-arrow-right"
                        severity="info"
                        size="small"
                        onClick={handleRouting}
                        tooltip="Sayfaya Git"
                    />
                );
            } else if (routeLink.type === 'external') {
                return (
                    <Button
                        icon="pi pi-external-link"
                        severity="info"
                        size="small"
                        onClick={handleRouting}
                        tooltip="Bağlantıyı Aç"
                    />
                );
            }
        };

        return (
            <Dialog
                visible={showModal}
                onHide={() => setShowModal(false)}
                header={selectedNotification.title}
                className="w-full max-w-lg"
                breakpoints={{ '960px': '75vw', '641px': '90vw' }}
            >
                <div className="space-y-4">
                    <p className="text-gray-600 dark:text-gray-300">
                        {selectedNotification.message}
                    </p>
                    
                    {selectedNotification.data && Object.keys(selectedNotification.data).length > 0 && selectedNotification.data.route === undefined && (
                        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                            <pre className="text-sm">
                                {JSON.stringify(
                                    Object.fromEntries(
                                        Object.entries(selectedNotification.data)
                                        .filter(([key]) => key !== 'route')
                                    ), 
                                    null, 
                                    2
                                )}
                            </pre>
                        </div>
                    )}

                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(selectedNotification.created_at).toLocaleString('tr-TR')}
                    </div>

                    <div className="flex justify-end gap-2">
                        {renderRouteButton()}
                        <Button
                            icon="pi pi-trash"
                            severity="danger"
                            size="small"
                            onClick={() => handleDelete(selectedNotification.id)}
                            tooltip="Bildirimi Sil"
                        />
                        <Button
                            icon="pi pi-times"
                            size="small"
                            onClick={() => setShowModal(false)}
                            tooltip="Kapat"
                        />
                    </div>
                </div>
            </Dialog>
        );
    };

    return (
        <>
            <Menu as="div" className="relative">
                <Menu.Button className={`p-2 rounded-lg relative ${
                    isDark 
                        ? 'hover:bg-gray-800' 
                        : 'hover:bg-gray-100'
                }`}>
                    <i className="pi pi-bell text-lg"></i>
                    {notifications.some(n => !n.read) && (
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                </Menu.Button>

                <Transition
                    as={Fragment}
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                >
                    <Menu.Items className={`absolute top-full right-0 mt-2 w-80 rounded-lg border shadow-lg ${
                        isDark ? 'bg-[#252d3d] border-gray-700' : 'bg-white border-gray-200'
                    }`}>
                        <div className="p-2">
                            <div className="flex items-center justify-between p-2 border-b border-gray-200 dark:border-gray-700">
                                <h3 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    Bildirimler
                                </h3>
                                {notifications.some(n => !n.read) && (
                                    <button 
                                        onClick={() => handleMarkAsRead()}
                                        className="text-sm text-primary hover:text-primary-600 transition-colors duration-200"
                                    >
                                        Tümünü okundu işaretle
                                    </button>
                                )}
                            </div>
                            <div className="max-h-[300px] overflow-y-auto">
                                {loading ? (
                                    <div className="p-4 text-center text-gray-500">
                                        Yükleniyor...
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div className="p-4 text-center text-gray-500">
                                        Bildirim bulunmuyor
                                    </div>
                                ) : (
                                    notifications.map((notification) => (
                                        <Menu.Item key={notification.id}>
                                            {({ active }) => (
                                                <div 
                                                    onClick={() => handleNotificationClick(notification)}
                                                    className={`p-2 ${
                                                        !notification.read 
                                                            ? isDark ? 'bg-gray-800/50' : 'bg-primary-50' 
                                                            : ''
                                                        } ${active ? isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100' : 
                                                        isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} 
                                                        rounded-lg cursor-pointer group`}
                                                >
                                                    <div className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'} flex items-center gap-2`}>
                                                        {!notification.read && (
                                                            <i className="pi pi-circle-fill text-[8px] text-primary-500" />
                                                        )}
                                                        {notification.title}
                                                    </div>
                                                    {notification.message && (
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                                            {notification.message}
                                                        </div>
                                                    )}
                                                    <div className="flex items-center justify-between mt-1">
                                                        <div className="text-xs text-gray-500">
                                                            {new Date(notification.created_at).toLocaleTimeString('tr-TR', {
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                                day: '2-digit',
                                                                month: '2-digit',
                                                                year: 'numeric'
                                                            })}
                                                        </div>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDelete(notification.id);
                                                            }}
                                                            className="text-xs text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                                        >
                                                            <i className="pi pi-trash mr-1" />
                                                            Sil
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </Menu.Item>
                                    ))
                                )}
                            </div>
                        </div>
                    </Menu.Items>
                </Transition>
            </Menu>
            {renderModal()}
        </>
    );
} 