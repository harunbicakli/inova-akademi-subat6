import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Head, useForm } from '@inertiajs/react';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { toast } from 'react-hot-toast';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        if (!data.password) {
            toast.error('Şifre alanı zorunludur');
            return;
        }
        if (!data.password_confirmation) {
            toast.error('Şifre tekrar alanı zorunludur');
            return;
        }
        if (data.password !== data.password_confirmation) {
            toast.error('Şifreler eşleşmiyor');
            return;
        }

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
            <Head title="Şifre Sıfırlama" />
            
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
                    <div className="bg-primary-600 p-6 dark:bg-primary-800">
                        <h2 className="text-center text-2xl font-bold text-white">
                            Şifre Sıfırlama
                        </h2>
                    </div>

                    <div className="p-8">
                        <form onSubmit={submit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-primary-700 dark:text-primary-200">
                                    E-posta
                                </label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-envelope" />
                                    <InputText
                                        type="email"
                                        value={data.email}
                                        className={`w-full dark:bg-gray-700 dark:text-white ${errors.email ? 'p-invalid' : ''}`}
                                        disabled
                                    />
                                </IconField>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-primary-700 dark:text-primary-200">
                                    Yeni Şifre
                                </label>
                                <IconField iconPosition="left">
                                    <InputIcon className="pi pi-lock" />
                                    <InputText
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={`w-full dark:bg-gray-700 dark:text-white ${errors.password ? 'p-invalid' : ''}`}
                                        placeholder="Yeni şifrenizi girin"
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

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    label="Şifreyi Sıfırla"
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
