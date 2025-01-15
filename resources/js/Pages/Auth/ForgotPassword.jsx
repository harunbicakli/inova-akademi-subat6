import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Head, useForm } from '@inertiajs/react';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { toast } from 'react-hot-toast';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (!data.email) {
            toast.error('E-posta alanı zorunludur');
            return;
        }
        post(route('password.email'));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
            <Head title="Şifremi Unuttum" />
            
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
                    <div className="bg-primary-600 p-6 dark:bg-primary-800">
                        <h2 className="text-center text-2xl font-bold text-white">
                            Şifremi Unuttum
                        </h2>
                    </div>

                    <div className="p-8">
                        <div className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                            Şifrenizi mi unuttunuz? Sorun değil. Sadece e-posta adresinizi bize bildirin, size yeni bir şifre belirlemenizi sağlayacak bir bağlantı göndereceğiz.
                        </div>

                        {status && (
                            <div className="mb-4 text-sm font-medium text-green-600 dark:text-green-400">
                                {status}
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

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    label="Şifre Sıfırlama Bağlantısı Gönder"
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
