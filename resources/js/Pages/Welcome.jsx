import { Head } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import 'primeicons/primeicons.css';

const CountUp = ({ end, duration = 2000 }) => {
    const [count, setCount] = useState(0);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        if (shouldReduceMotion) {
            setCount(end);
            return;
        }

        let startTime = null;
        const animate = (currentTime) => {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, [end, duration, shouldReduceMotion]);

    return <span>{count.toLocaleString()}</span>;
};

export default function Welcome({ auth }) {
    const shouldReduceMotion = useReducedMotion();
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        
        checkMobile();
        window.addEventListener('resize', checkMobile);
        
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const backgroundAnimation = isMobile ? {
        animate: {
            backgroundPosition: ['0% 0%', '100% 100%'],
            scale: [1, 1.05, 1]
        },
        transition: {
            duration: 15,
            repeat: Infinity,
            repeatType: "reverse"
        }
    } : {
        animate: {
            backgroundPosition: ['0% 0%', '100% 100%'],
            scale: [1, 1.1, 1]
        },
        transition: {
            duration: 10,
            repeat: Infinity,
            repeatType: "reverse"
        }
    };

    const defaultAnimation = {
        initial: isMobile ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: isMobile ? 0.3 : 0.6 }
    };

    const scaleAnimation = {
        whileHover: isMobile ? {} : { scale: 1.05 },
        whileTap: isMobile ? { scale: 0.98 } : { scale: 0.95 }
    };

    return (
        <>
            <Head title={import.meta.env.VITE_APP_NAME} />
            <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-500 relative overflow-hidden">
                {/* Animasyonlu Arka Plan Efektleri */}
                <div className="absolute inset-0 overflow-hidden">
                    <motion.div
                        className="absolute -inset-[10px] opacity-50"
                        {...backgroundAnimation}
                        style={{
                            background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.3) 0%, rgba(30, 64, 175, 0.1) 100%)',
                            filter: 'blur(40px)'
                        }}
                    />
                </div>

                <div className="container mx-auto px-4 py-16 relative">
                    {auth.user && (
                        <motion.div
                            {...defaultAnimation}
                            className="absolute top-8 right-4 bg-white/10 backdrop-blur-lg rounded-full px-6 py-3 text-white flex items-center gap-2"
                        >
                            <i className="pi pi-user text-xl"></i>
                            <span>Hoş geldin, {auth.user.name}</span>
                        </motion.div>
                    )}

                    <motion.div
                        {...defaultAnimation}
                        className="text-center"
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: isMobile ? 0.3 : 0.5 }}
                            className={`mb-8 ${auth.user ? 'mt-16' : ''}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 218 218" fill="none" className="w-24 h-24 mx-auto">
                                <g clipPath="url(#clip0_580_3533)">
                                    <rect width="218" height="218" fill="white"></rect>
                                    <rect width="218" height="218" fill="white"></rect>
                                    <circle cx="56.5" cy="52.5" r="7.5" fill="#231F20"></circle>
                                    <path d="M189.478 98.8078C178.782 108.652 165.842 118.644 151.382 128.186C136.927 137.724 121.301 146.582 105.41 154.244C89.5141 161.908 73.7245 168.195 58.9598 172.764C44.1671 177.342 30.8586 180.053 19.7655 180.869C8.51942 181.695 0.510871 180.5 -4.45461 178.218C-8.942 176.156 -10.5765 173.475 -10.8613 170.16C-11.2109 166.09 -9.59048 159.827 -4.30521 151.387C0.877199 143.111 8.95916 133.744 19.6888 123.87C30.3851 114.026 43.3243 104.034 57.7851 94.4916C72.2394 84.9537 87.8656 76.0955 103.757 68.4337C119.653 60.7701 135.442 54.4824 150.207 49.9134C165 45.3357 178.308 42.6244 189.401 41.8092C200.647 40.9828 208.656 42.178 213.621 44.4598C218.109 46.5219 219.743 49.2023 220.028 52.5176C220.378 56.588 218.757 62.8507 213.472 71.291C208.29 79.5671 200.208 88.9333 189.478 98.8078L189.478 98.8078Z" stroke="url(#paint0_linear_580_3533)" strokeWidth="16.0196"></path>
                                    <path d="M115.987 63.8672H130.553L169.907 153.947H153.296L144.224 132.353H101.932L92.7321 153.947H76.6328L115.987 63.8672ZM138.475 118.43L123.014 82.654L107.681 118.43H138.475Z" fill="#231F20"></path>
                                    <path d="M48.5391 64.5061H64.255V153.947H48.5391V64.5061Z" fill="#231F20"></path>
                                    <path d="M104.508 90.1884L110.683 76.1334L112.813 72.9391L131.979 67.4023L136.238 76.9853L104.508 90.1884Z" fill="#231F20"></path>
                                    <path d="M64.2597 114.039V101.262L48.7141 111.271V126.177L64.2597 114.039Z" fill="#231F20"></path>
                                    <path d="M189.478 98.8078C169.033 117.623 140.872 136.551 110.576 151.706C80.2347 166.885 50.4861 176.912 27.293 180.07C15.6715 181.653 6.62056 181.382 0.220012 179.806C-6.17151 178.232 -8.93533 175.654 -10.0462 173.322C-11.2117 170.876 -11.5248 166.698 -8.82668 160.043C-6.15766 153.459 -0.910211 145.456 7.20539 136.425" stroke="url(#paint1_linear_580_3533)" strokeWidth="16.0196"></path>
                                </g>
                                <defs>
                                    <linearGradient id="paint0_linear_580_3533" x1="-9.662" y1="184.268" x2="234.005" y2="33.346" gradientUnits="userSpaceOnUse">
                                        <stop stopColor="#25BEFF"></stop>
                                        <stop offset="1" stopColor="#8151A1"></stop>
                                    </linearGradient>
                                    <linearGradient id="paint1_linear_580_3533" x1="-9.662" y1="184.268" x2="234.005" y2="33.346" gradientUnits="userSpaceOnUse">
                                        <stop stopColor="#25BEFF"></stop>
                                        <stop offset="1" stopColor="#8151A1"></stop>
                                    </linearGradient>
                                    <clipPath id="clip0_580_3533">
                                        <rect width="218" height="218" rx="54.5" fill="white"></rect>
                                    </clipPath>
                                </defs>
                            </svg>
                        </motion.div>

                        <motion.h1
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: isMobile ? 0.3 : 0.5 }}
                            className="text-4xl md:text-6xl font-bold text-white mb-6"
                        >
                            İnova Akademi
                        </motion.h1>
                        <motion.p
                            {...defaultAnimation}
                            transition={{ delay: isMobile ? 0.1 : 0.3, duration: isMobile ? 0.3 : 0.5 }}
                            className="text-lg md:text-xl text-white/90 mb-12 max-w-2xl mx-auto"
                        >
                            Geleceğin eğitim platformuna hoş geldiniz. Yenilikçi öğrenme deneyimi için hemen başlayın.
                        </motion.p>
                        
                        {auth.user ? (
                            <motion.div {...defaultAnimation} className="space-x-4">
                                <motion.button
                                    {...scaleAnimation}
                                    className="px-6 md:px-8 py-3 bg-white text-purple-600 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 inline-flex"
                                    onClick={() => router.visit(route('dashboard'))}
                                >
                                    <i className="pi pi-th-large text-lg"></i>
                                    Panele Git
                                </motion.button>
                            </motion.div>
                        ) : (
                            <motion.div {...defaultAnimation} className="space-y-4 md:space-y-0 md:space-x-4 flex flex-col md:flex-row justify-center">
                                <motion.button
                                    {...scaleAnimation}
                                    className="px-6 md:px-8 py-3 bg-white text-purple-600 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 justify-center"
                                    onClick={() => router.visit(route('login'))}
                                >
                                    <i className="pi pi-sign-in text-lg"></i>
                                    Giriş Yap
                                </motion.button>
                                
                                <motion.button
                                    {...scaleAnimation}
                                    className="px-6 md:px-8 py-3 bg-purple-700 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 justify-center"
                                    onClick={() => router.visit(route('register'))}
                                >
                                    <i className="pi pi-user-plus text-lg"></i>
                                    Kayıt Ol
                                </motion.button>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* İstatistikler Bölümü */}
                    <motion.div
                        {...defaultAnimation}
                        transition={{ delay: isMobile ? 0.2 : 0.8, duration: isMobile ? 0.3 : 0.7 }}
                        className="mt-16 md:mt-20 mb-16 md:mb-20"
                    >
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                            {[
                                { number: 15000, label: "Öğrenci", icon: "pi-users" },
                                { number: 1200, label: "Öğretmen", icon: "pi-user" },
                                { number: 45, label: "Kurum", icon: "pi-building" },
                                { number: 25000, label: "Sınav", icon: "pi-file-edit" }
                            ].map((stat, index) => (
                                <motion.div
                                    key={index}
                                    {...defaultAnimation}
                                    transition={{ delay: isMobile ? 0.1 * index : 1 + index * 0.2, duration: isMobile ? 0.3 : 0.5 }}
                                    className="text-center p-4 md:p-6 bg-white/10 backdrop-blur-lg rounded-2xl hover:bg-white/20 transition-all duration-300 group"
                                    {...(isMobile ? {} : { whileHover: { scale: 1.02 } })}
                                >
                                    <div className="flex justify-center mb-2 md:mb-4">
                                        <i className={`pi ${stat.icon} text-2xl md:text-4xl text-white/80 group-hover:text-white transition-colors duration-300`}></i>
                                    </div>
                                    <div className="text-2xl md:text-4xl font-bold text-white mb-1 md:mb-2">
                                        <CountUp end={stat.number} duration={isMobile ? 1000 : 2000} />+
                                    </div>
                                    <div className="text-sm md:text-base text-white/80 group-hover:text-white transition-colors duration-300">{stat.label}</div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        {...defaultAnimation}
                        transition={{ delay: isMobile ? 0.3 : 0.9, duration: isMobile ? 0.3 : 0.7 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8"
                    >
                        {[
                            {
                                title: "Kaliteli Eğitim",
                                description: "Uzman öğretmenlerle profesyonel gelişiminizi destekleyin",
                                icon: "pi-star"
                            },
                            {
                                title: "Esnek Öğrenme",
                                description: "Kendi hızınızda, istediğiniz yerden eğitim alın",
                                icon: "pi-clock"
                            },
                            {
                                title: "Online Sınavlar",
                                description: "Gelişiminizi ölçün ve başarınızı belgeleyin",
                                icon: "pi-check-circle"
                            }
                        ].map((feature, index) => (
                            <motion.div
                                key={index}
                                {...defaultAnimation}
                                transition={{ delay: isMobile ? 0.1 * index : 1.2 + index * 0.2, duration: isMobile ? 0.3 : 0.5 }}
                                className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 md:p-6 text-white hover:bg-white/20 transition-all duration-300 group"
                                {...(isMobile ? {} : { whileHover: { scale: 1.02 } })}
                            >
                                <div className="flex items-center gap-3 mb-2 md:mb-3">
                                    <i className={`pi ${feature.icon} text-xl md:text-2xl text-white/80 group-hover:text-white transition-colors duration-300`}></i>
                                    <h3 className="text-lg md:text-xl font-semibold">{feature.title}</h3>
                                </div>
                                <p className="text-sm md:text-base text-white/80 group-hover:text-white transition-colors duration-300">{feature.description}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </>
    );
}
