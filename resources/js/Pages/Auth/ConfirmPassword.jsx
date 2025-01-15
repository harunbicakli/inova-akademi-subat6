import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Head, useForm } from '@inertiajs/react';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { toast } from 'react-hot-toast';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (!data.password) {
            toast.error('Şifre alanı zorunludur');
            return;
        }
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
            <Head title="Şifre Doğrulama" />
            
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
                    <div className="bg-primary-600 p-6 dark:bg-primary-800">
                        <h2 className="text-center text-2xl font-bold text-white">
                            Şifre Doğrulama
                        </h2>
                    </div>

                    <div className="p-8">
                        <div className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                            Bu uygulama alanı güvenlidir. Devam etmeden önce lütfen şifrenizi doğrulayın.
                        </div>

                        <form onSubmit={submit} className="space-y-6">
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

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    label="Doğrula"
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
