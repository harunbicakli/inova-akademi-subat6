import { Button } from 'primereact/button';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
            <Head title="E-posta Doğrulama" />
            
            <div className="flex min-h-screen items-center justify-center p-4">
                <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
                    <div className="bg-primary-600 p-6 dark:bg-primary-800">
                        <h2 className="text-center text-2xl font-bold text-white">
                            E-posta Doğrulama
                        </h2>
                    </div>

                    <div className="p-8">
                        <div className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                            Kayıt olduğunuz için teşekkürler! Başlamadan önce, size gönderdiğimiz e-postadaki bağlantıya tıklayarak e-posta adresinizi doğrulayabilir misiniz? E-postayı almadıysanız, size yenisini gönderebiliriz.
                        </div>

                        {status === 'verification-link-sent' && (
                            <div className="mb-4 text-sm font-medium text-green-600 dark:text-green-400">
                                Kayıt sırasında verdiğiniz e-posta adresine yeni bir doğrulama bağlantısı gönderildi.
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-6">
                            <div className="flex items-center justify-between">
                                <Button
                                    type="submit"
                                    label="Doğrulama E-postasını Tekrar Gönder"
                                    size="small"
                                    disabled={processing}
                                    className="bg-primary-600 hover:bg-primary-700 dark:bg-primary-700 dark:hover:bg-primary-600"
                                />

                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="text-sm text-primary-600 hover:text-primary-800 dark:text-primary-200 dark:hover:text-primary-100 hover:underline"
                                >
                                    Çıkış Yap
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
