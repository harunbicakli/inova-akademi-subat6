import MainLayout from '@/Layouts/MainLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import {toast} from 'react-hot-toast';
import { useRef } from 'react';

export default function Edit({ mustVerifyEmail, status }) {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: user.name,
        email: user.email,
    });

    const { data: passwordData, setData: setPasswordData, put: updatePassword, errors: passwordErrors, reset: resetPassword, processing: passwordProcessing } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            preserveScroll: true,
            onSuccess: () => toast.success('Profil bilgileri güncellendi'),
            onError: () => toast.error('Profil bilgileri güncellenirken bir hata oluştu'),
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        updatePassword(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                resetPassword();
                toast.success('Şifre başarıyla güncellendi');
            },
            onError: (errors) => {
                if (errors.password) {
                    resetPassword('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    resetPassword('current_password');
                    currentPasswordInput.current?.focus();
                }
                toast.error('Şifre güncellenirken bir hata oluştu');
            },
        });
    };

    return (
        <MainLayout>
            <Head title="Profil" />

            <div className="">
                <div className="mx-auto">
                    {/* Profil Başlık */}
                    <div className="mb-4">
                        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Profil Ayarları</h1>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Hesap bilgilerinizi ve güvenlik ayarlarınızı buradan yönetebilirsiniz.
                        </p>
                    </div>

                    {/* Profil Bilgileri Kartı */}
                    <Card className="mb-6">
                        <div className="mb-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profil Bilgileri</h2>
                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                Hesap bilgilerinizi güncelleyin.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Ad Soyad
                                    </label>
                                    <InputText
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={`w-full ${errors.name ? 'p-invalid' : ''}`}
                                        required
                                        autoComplete="name"
                                    />
                                    {errors.name && <small className="p-error block">{errors.name}</small>}
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        E-posta
                                    </label>
                                    <InputText
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`w-full ${errors.email ? 'p-invalid' : ''}`}
                                        required
                                        autoComplete="username"
                                    />
                                    {errors.email && <small className="p-error block">{errors.email}</small>}
                                </div>
                            </div>

                            {mustVerifyEmail && user.email_verified_at === null && (
                                <div>
                                    <p className="mt-2 text-sm text-gray-800 dark:text-gray-200">
                                        E-posta adresiniz doğrulanmamış.
                                        <Link
                                            href={route('verification.send')}
                                            method="post"
                                            as="button"
                                            className="ml-2 text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400"
                                        >
                                            Doğrulama e-postasını tekrar gönder.
                                        </Link>
                                    </p>

                                    {status === 'verification-link-sent' && (
                                        <div className="mt-2 text-sm font-medium text-green-600 dark:text-green-400">
                                            Yeni bir doğrulama bağlantısı e-posta adresinize gönderildi.
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex justify-end">
                                <Button 
                                    type="submit" 
                                    label="Değişiklikleri Kaydet" 
                                    icon="pi pi-check" 
                                    size="small"
                                    loading={processing}
                                />
                            </div>
                        </form>
                    </Card>

                    {/* Şifre Değiştirme Kartı */}
                    <Card>
                        <div className="mb-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Şifre Değiştir</h2>
                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                Güvenliğiniz için güçlü bir şifre kullanmanızı öneririz.
                            </p>
                        </div>

                        <form onSubmit={submitPassword} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label htmlFor="current_password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Mevcut Şifre
                                    </label>
                                    <InputText
                                        id="current_password"
                                        ref={currentPasswordInput}
                                        type="password"
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData('current_password', e.target.value)}
                                        className={`w-full ${passwordErrors.current_password ? 'p-invalid' : ''}`}
                                        autoComplete="current-password"
                                    />
                                    {passwordErrors.current_password && <small className="p-error block">{passwordErrors.current_password}</small>}
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Yeni Şifre
                                    </label>
                                    <InputText
                                        id="password"
                                        ref={passwordInput}
                                        type="password"
                                        value={passwordData.password}
                                        onChange={(e) => setPasswordData('password', e.target.value)}
                                        className={`w-full ${passwordErrors.password ? 'p-invalid' : ''}`}
                                        autoComplete="new-password"
                                    />
                                    {passwordErrors.password && <small className="p-error block">{passwordErrors.password}</small>}
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Yeni Şifre (Tekrar)
                                    </label>
                                    <InputText
                                        id="password_confirmation"
                                        type="password"
                                        value={passwordData.password_confirmation}
                                        onChange={(e) => setPasswordData('password_confirmation', e.target.value)}
                                        className={`w-full ${passwordErrors.password_confirmation ? 'p-invalid' : ''}`}
                                        autoComplete="new-password"
                                    />
                                    {passwordErrors.password_confirmation && <small className="p-error block">{passwordErrors.password_confirmation}</small>}
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button 
                                    type="submit" 
                                    label="Şifreyi Güncelle" 
                                    icon="pi pi-lock" 
                                    severity="warning"
                                    size="small"
                                    loading={passwordProcessing}
                                />
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </MainLayout>
    );
}
