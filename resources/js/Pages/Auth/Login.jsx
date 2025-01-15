import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Head, Link, useForm } from '@inertiajs/react';
import { toast } from 'react-hot-toast';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        if (!data.email) {
            toast.error('E-posta alanı zorunludur');
            return;
        }
        if (!data.password) {
            toast.error('Şifre alanı zorunludur');
            return;
        }

        post(route('login'), {
            onFinish: () => {
                reset('password');
            },
            onError: (errors) => {
                if (errors.error) {
                    // Genel hata mesajı
                    toast.error(errors.error);
                } else {
                    // Validasyon hataları
                    Object.keys(errors).forEach((key) => {
                        toast.error(errors[key]);
                    });
                }
            },
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
            <Head title="Giriş Yap" />
            
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
                    <div className="bg-primary-600 p-6 dark:bg-primary-800">
                        <h2 className="text-center text-2xl font-bold text-white">
                            Tekrar Hoşgeldiniz
                        </h2>
                    </div>

                    <div className="p-8">
                        {status && (
                            <div className="mb-4 rounded-lg bg-primary-50 p-3 text-sm text-primary-600 dark:bg-primary-900/50 dark:text-primary-200">
                                {status}
                            </div>
                        )}

                        {errors.error && (
                            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/50 dark:text-red-200 flex items-center">
                                <i className="pi pi-exclamation-circle mr-2" />
                                {errors.error}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-6">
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

                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <div className="flex items-center cursor-pointer" 
                                         onClick={() => setData('remember', !data.remember)}>
                                        <Checkbox
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.checked)}
                                            className="mr-2"
                                        />
                                        <span className="text-sm text-primary-600 dark:text-primary-200 select-none">
                                            Beni Hatırla
                                        </span>
                                    </div>
                                </div>
                                
                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-sm text-primary-600 hover:text-primary-800 dark:text-primary-200 dark:hover:text-primary-100 hover:underline"
                                    >
                                        Şifremi Unuttum
                                    </Link>
                                )}
                            </div>

                            <Button
                                type="submit"
                                label="Giriş Yap"
                                size="small"
                                disabled={processing}
                                className="w-full bg-primary-600 hover:bg-primary-700 dark:bg-primary-700 dark:hover:bg-primary-600"
                            />
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
