import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Head, Link, useForm } from '@inertiajs/react';
import { toast } from 'react-hot-toast';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        // Frontend validation
        const errors = {};
        
        if (!data.name) {
            errors.name = 'Ad Soyad alanı zorunludur';
        } else if (data.name.length < 3) {
            errors.name = 'Ad Soyad en az 3 karakter olmalıdır';
        }

        if (!data.email) {
            errors.email = 'E-posta alanı zorunludur';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.email = 'Geçerli bir e-posta adresi giriniz';
        }

        if (!data.password) {
            errors.password = 'Şifre alanı zorunludur';
        } else if (data.password.length < 8) {
            errors.password = 'Şifre en az 8 karakter olmalıdır';
        }

        if (!data.password_confirmation) {
            errors.password_confirmation = 'Şifre tekrar alanı zorunludur';
        } else if (data.password !== data.password_confirmation) {
            errors.password_confirmation = 'Şifreler eşleşmiyor';
        }

        // Eğer hata varsa
        if (Object.keys(errors).length > 0) {
            // Her hatayı toast ile göster
            Object.values(errors).forEach((error) => {
                toast.error(error);
            });
            return;
        }

        // Validation geçerse formu gönder
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
            onError: (errors) => {
                Object.keys(errors).forEach((key) => {
                    toast.error(errors[key]);
                });
            },
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
            <Head title="Kayıt Ol" />
            
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
                    <div className="bg-primary-600 p-6 dark:bg-primary-800">
                        <h2 className="text-center text-2xl font-bold text-white">
                            Hesap Oluştur
                        </h2>
                    </div>

                    <div className="p-8">
                        <form onSubmit={submit} className="space-y-6">
                        <div className="mb-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-600 dark:bg-yellow-900/50 dark:text-yellow-200 flex items-center">
                                <i className="pi pi-exclamation-triangle mr-2" />
                                Sistem Geliştirme Aşamasında Olduğu İçin Oluşturulacak Hesap Sistem Yöneticisi Hesabıdır.
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-primary-700 dark:text-primary-200">
                                    Ad Soyad
                                </label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-user" />
                                    <InputText
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={`w-full dark:bg-gray-700 dark:text-white ${errors.name ? 'p-invalid' : ''}`}
                                        placeholder="Adınızı ve soyadınızı girin"
                                    />
                                </IconField>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-primary-700 dark:text-primary-200">
                                    E-posta
                                </label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-envelope" />
                                    <InputText
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`w-full dark:bg-gray-700 dark:text-white ${errors.email ? 'p-invalid' : ''}`}
                                        placeholder="E-posta adresinizi girin"
                                    />
                                </IconField>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-primary-700 dark:text-primary-200">
                                    Şifre
                                </label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-lock" />
                                    <InputText
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={`w-full dark:bg-gray-700 dark:text-white ${errors.password ? 'p-invalid' : ''}`}
                                        placeholder="Şifrenizi girin"
                                    />
                                </IconField>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-primary-700 dark:text-primary-200">
                                    Şifre Tekrar
                                </label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-lock" />
                                    <InputText
                                        type="password"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        className={`w-full dark:bg-gray-700 dark:text-white ${errors.password_confirmation ? 'p-invalid' : ''}`}
                                        placeholder="Şifrenizi tekrar girin"
                                    />
                                </IconField>
                            </div>

                            <div className="flex items-center justify-end space-x-4">
                                <Link
                                    href={route('login')}
                                    className="text-sm text-primary-600 hover:text-primary-800 dark:text-primary-200 dark:hover:text-primary-100 hover:underline"
                                >
                                    Zaten hesabınız var mı?
                                </Link>

                                <Button
                                    type="submit"
                                    label="Kayıt Ol"
                                    size="small"
                                    disabled={processing}
                                    className="bg-primary-600 hover:bg-primary-700 dark:bg-primary-700 dark:hover:bg-primary-600"
                                />
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
