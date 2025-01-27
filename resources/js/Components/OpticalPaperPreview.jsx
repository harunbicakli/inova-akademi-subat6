import React, { useState } from 'react';
import { Slider } from 'primereact/slider';
import { useTheme } from '@/Contexts/ThemeContext';

import { Tooltip } from 'primereact/tooltip';
        
export default function OpticalPaperPreview({ paper_details, areas, hideControls=false, initialScale=17}) {
    const [scale, setScale] = useState(initialScale);
    const { isDark } = useTheme();
    
    // Kağıt boyutları
    const paperWidth = parseInt(paper_details.xl) * scale;
    const paperHeight = parseInt(paper_details.yl) * scale;

    // Grid çizgi rengi
    const gridColor = isDark ? '#374151' : '#e2e8f0';

    // Alan tiplerine göre renkler (light/dark)
    const areaColors = {
        'identity': 'bg-blue-200/50 border-blue-500 dark:bg-blue-900/50 dark:border-blue-400',
        'book_number': 'bg-green-200/50 border-green-500 dark:bg-green-900/50 dark:border-green-400',
        'lesson': 'bg-purple-200/50 border-purple-500 dark:bg-purple-900/50 dark:border-purple-400',
        'name_surname': 'bg-orange-200/50 border-orange-500 dark:bg-orange-900/50 dark:border-orange-400'
    };

    // Alan tiplerine göre başlıklar
    const areaLabels = {
        'identity': 'Kimlik Numarası',
        'book_number': 'Kitapçık',
        'lesson': 'Ders',
        'name_surname': 'Ad Soyad'
    };

    return (
        <div className="flex flex-col gap-4 p-4">
            {!hideControls && (
                <>
                    <Tooltip target=".tooltip-target" mouseTrack />
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium dark:text-gray-300">Ölçek: {scale}x</span>
                        <Slider 
                            value={scale} 
                            onChange={(e) => setScale(e.value)} 
                            min={5} 
                            max={30} 
                            className="w-64"
                        />
                    </div>

                    <div className="flex gap-4 flex-wrap">
                        {Object.entries(areaLabels).map(([key, label]) => (
                            <div key={key} className="flex items-center gap-2">
                                <div className={`w-4 h-4 border ${areaColors[key]}`} />
                                <span className="text-sm dark:text-gray-300">{label}</span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            <div className="relative border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg overflow-auto"
                style={{ 
                    width: `${paperWidth + 40}px`, 
                    height: `${paperHeight + 40}px` 
                }}>
                {/* Kağıt şablonu */}
                <div className="absolute left-5 top-5 dark:bg-gray-800"
                    style={{ 
                        width: `${paperWidth}px`, 
                        height: `${paperHeight}px`,
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0'
                    }}
                >
                    {/* Koordinat çizgileri */}
                    <div className="absolute inset-0 dark:bg-gray-800" 
                        style={{ 
                            backgroundImage: `
                                linear-gradient(to right, ${gridColor} 1px, transparent 1px),
                                linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)
                            `,
                            backgroundSize: `${scale}px ${scale}px`,
                            width: '100%',
                            height: '100%'
                        }} 
                    />

                    {/* Son çizgiler için ekstra div */}
                    <div className="absolute border-gray-200 dark:border-gray-700" style={{
                        right: 0,
                        top: 0,
                        width: '1px',
                        height: '100%',
                        backgroundColor: gridColor
                    }} />
                    <div className="absolute border-gray-200 dark:border-gray-700" style={{
                        left: 0,
                        bottom: 0,
                        width: '100%',
                        height: '1px',
                        backgroundColor: gridColor
                    }} />

                    {/* Alanlar */}
                    {areas.map((area, index) => (
                        <div
                            key={index}
                            className={`tooltip-target absolute border ${areaColors[area.name]} hover:opacity-80 transition-opacity`}
                            style={{
                                left: `${area.x_start * scale}px`,
                                top: `${(area.y_start - 1) * scale}px`,
                                width: `${area.x_length * scale}px`,
                                height: `${area.y_length * scale}px`
                            }}
                            data-pr-position="top"
                            data-pr-tooltip={`${area.order}. ${areaLabels[area.name]} ${area.lesson_id ? `(${area.lesson.name})` : ''} (${area.x_start},${area.x_end +1}) - (${area.y_start},${area.y_end})`}
                        >
                            {scale > 8 && (
                                <div className="absolute -top-5 left-0 text-xs whitespace-nowrap dark:text-gray-300">
                                    {area.order}. {areaLabels[area.name]} {area.lesson_id ? `(${area.lesson.name})` : ''}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* X ekseni koordinatları */}
                <div className="absolute left-5 top-0 flex">
                    {[...Array(parseInt(paper_details.xl))].map((_, i) => (
                        <div key={i} 
                            className="flex justify-center items-center text-gray-500 dark:text-gray-400"
                            style={{ width: `${scale}px`, height: '20px', fontSize: `${scale / 1.5}px` }}>
                            {i + 1}
                        </div>
                    ))}
                </div>

                {/* Y ekseni koordinatları */}
                <div className="absolute left-0 top-5 flex flex-col">
                    {[...Array(parseInt(paper_details.yl))].map((_, i) => (
                        <div key={i} 
                            className="flex justify-center items-center text-gray-500 dark:text-gray-400"
                            style={{ width: '20px', height: `${scale}px`, fontSize: `${scale / 1.5}px` }}>
                            {i + 1}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
} 