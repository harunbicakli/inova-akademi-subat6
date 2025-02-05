import React, { useState } from 'react';
import { Slider } from 'primereact/slider';
import { useTheme } from '@/Contexts/ThemeContext';
import { Checkbox } from 'primereact/checkbox';
import { Tooltip } from 'primereact/tooltip';
import { classNames } from 'primereact/utils';
import { useSessionStorage } from 'primereact/hooks';
import { Button } from 'primereact/button';
export default function OpticalPaperPreview({ paper_details, areas, hideControls=false, initialScale=17}) {
    console.log(areas);
    const [scale, setScale] = useState(initialScale);
    const { isDark } = useTheme();
    const [showAllowedChars, setShowAllowedChars] = useState(true);
    const [showNames, setShowNames] = useState(true);
    const [showGridLines, setShowGridLines] = useState(true);
    // Kağıt boyutları
    const paperWidth = parseInt(paper_details.xl) * scale;
    const paperHeight = parseInt(paper_details.yl) * scale;
    const [selectedChars, setSelectedChars] = useSessionStorage({},"selectedChars");
    const handleCharClick = (char, area) => {
        if(selectedChars[area] == char) {
            setSelectedChars(prev => {
                const newState = {...prev};
                delete newState[area];
                return newState;
            });

        } else {
            setSelectedChars({...selectedChars, [area]: char});
        }
    }
    const isCharSelected = (char, area) => {
        return selectedChars[area] === char;
    }
    // Grid çizgi rengi
    const gridColor = isDark ? '#374151' : '#e2e8f0';
    // Alan tiplerine göre renkler (light/dark)
    const areaColors = {
        'identity': 'bg-blue-200/50 border-blue-500 dark:bg-blue-900/50 dark:border-blue-400',
        'book_number': 'bg-green-200/50 border-green-500 dark:bg-green-900/50 dark:border-green-400',
        'lesson': 'bg-purple-200/50 border-purple-500 dark:bg-purple-900/50 dark:border-purple-400',
        'name_surname': 'bg-orange-200/50 border-orange-500 dark:bg-orange-900/50 dark:border-orange-400',
        'branch': 'bg-red-200/50 border-red-500 dark:bg-red-900/50 dark:border-red-400',
        'graduate': 'bg-yellow-200/50 border-yellow-500 dark:bg-yellow-900/50 dark:border-yellow-400',
        'classroom': 'bg-pink-200/50 border-pink-500 dark:bg-pink-900/50 dark:border-pink-400',
        'exam_type': 'bg-gray-200/50 border-gray-500 dark:bg-gray-900/50 dark:border-gray-400',
        'area': 'bg-teal-200/50 border-teal-500 dark:bg-teal-900/50 dark:border-teal-400',
        'gender': 'bg-cyan-200/50 border-cyan-500 dark:bg-cyan-900/50 dark:border-cyan-400',
        'number': 'bg-lime-200/50 border-lime-500 dark:bg-lime-900/50 dark:border-lime-400',
        'school_type': 'bg-amber-200/50 border-amber-500 dark:bg-amber-900/50 dark:border-amber-400',
        'header': 'bg-rose-200/50 border-rose-500 dark:bg-rose-900/50 dark:border-rose-400',
        'student_number': 'bg-lime-200/50 border-lime-500 dark:bg-lime-900/50 dark:border-lime-400',
        'institution_number': 'bg-lime-200/50 border-lime-500 dark:bg-lime-900/50 dark:border-lime-400',
        'phone': 'bg-lime-200/50 border-lime-500 dark:bg-lime-900/50 dark:border-lime-400',
        'identity_number': 'bg-lime-200/50 border-lime-500 dark:bg-lime-900/50 dark:border-lime-400'
    };

    // Alan tiplerine göre başlıklar
    const areaLabels = {
        'identity': 'Kimlik Numarası',
        'book_number': 'Kitapçık',
        'lesson': 'Ders',
        'name_surname': 'Ad Soyad',
        'branch': 'Şube',
        'classroom': 'Sınıf',
        'graduate': 'Mezun',
        'exam_type': 'Sınav Tipi',
        'area': 'Alan',
        'gender': 'Cinsiyet',
        'bracket': 'Ayraç',
        'number': 'Numara',
        'school_type': 'Okul Tipi',
        'student_number': 'Öğrenci Numarası',
        'institution_number': 'Kurum Numarası',
        'phone': 'Telefon Numarası',
        'identity_number': 'Kimlik Numarası'
    };

    return (
        <div className="flex flex-col gap-4 p-4 items-center ">
            {!hideControls && (
                <div className='flex gap-4 flex-wrap'>
                    <Tooltip target=".tooltip-target" />
                    
                    <div className="flex items-center gap-4">
                        <Checkbox inputId="showAllowedChars" checked={showAllowedChars} onChange={(e) => setShowAllowedChars(e.checked)} />
                        <label htmlFor="showAllowedChars" className="text-sm font-medium dark:text-gray-300">İzin Verilen Karakterleri {showAllowedChars ? "Gizle" : "Göster"}</label>
                    </div>
                    <div className="flex items-center gap-4">
                        <Checkbox inputId="showNames" checked={showNames} onChange={(e) => setShowNames(e.checked)} />
                        <label htmlFor="showNames" className="text-sm font-medium dark:text-gray-300">Alan Adlarını {showNames ? "Gizle" : "Göster"}</label>
                    </div>
                    <div className="flex items-center gap-4">
                        <Checkbox inputId="showGridLines" checked={showGridLines} onChange={(e) => setShowGridLines(e.checked)} />
                        <label htmlFor="showGridLines" className="text-sm font-medium dark:text-gray-300">Koordinat Çizgilerini {showGridLines ? "Gizle" : "Göster"}</label>
                    </div>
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
                        <Button 
                            onClick={() => setSelectedChars({})}
                            severity="warning"
                            label="Seçili Karakterleri Temizle"
                            hidden={Object.keys(selectedChars).length === 0}
                            size="small"
                            icon="pi pi-trash"
                        />
                    </div>
                    
                    <div className="flex gap-4 flex-wrap hidden">
                        {Object.entries(areaLabels).map(([key, label]) => (
                            <div key={key} className="flex items-center gap-2">
                                <div className={`w-4 h-4 border ${areaColors[key]}`} />
                                <span className="text-sm dark:text-gray-300">{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="relative border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg overflow-auto"
                style={{
                    width: `${paperWidth + 40}px`,
                    height: `${paperHeight + 40}px`
                }}>
                {/* Kağıt şablonu */}
                <div className="left-5 top-5 dark:bg-gray-800"
                    style={{
                        width: `${paperWidth}px`,
                        height: `${paperHeight}px`,
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        position: 'absolute',
                    }}
                >
                    {/* Koordinat çizgileri */}
                    <div className="absolute inset-0 dark:bg-gray-800"
                        style={{
                            backgroundImage: `${showGridLines ? `
                                linear-gradient(to right, ${gridColor} 1px, transparent 1px),
                                linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)
                            ` : 'none'}`,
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
                    {areas.map((area, index) => {
                        if(area.name == "unknown" || area.name == "bracket") return null;
                        return ((
                            <div
                                key={index+area.name}
                                className={`tooltip-target absolute border ${areaColors[area.name]} hover:opacity-80 transition-opacity`}
                                style={{
                                    left: `${area.x_start * scale}px`,
                                    top: `${(area.y_start - 1) * scale}px`,
                                    width: `${area.x_length * scale}px`,
                                    height: `${area.y_length * scale}px`
                                }}
                                
                            >
                                {showAllowedChars && (<>
                                {area.level === "D" && (<>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: `repeat(${area.x_length}, 1fr)`,
                                }}>
                                    
                                        {Array.from({length:area.x_length}, (_, index2) => (
                                            <div key={index2}>
                                                {area.allowed_chars.split('').map((char, index) => (
                                                    <div key={index} style={{
                                                        boxSizing: 'border-box',
                                                        width: `${scale - 2}px`,
                                                        height: `${scale - 1}px`,
                                                        margin: '1px',
                                                        fontSize: `${(scale / 1.5) - 0.8}px`,
                                                    }} 
                                                    onClick={() => handleCharClick(char, `${area.order}-${area.level}-${index2}`)}
                                                    className={classNames("flex items-center justify-center border border-black dark:border-gray-200 rounded-full hover:bg-gray-700 hover:text-white dark:hover:bg-gray-50 dark:hover:text-black cursor-pointer",{
                                                        "bg-gray-700 text-white dark:bg-gray-50 dark:text-black": isCharSelected(char, `${area.order}-${area.level}-${index2}`),
                                                        "bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-400": !isCharSelected(char, `${area.order}-${area.level}-${index2}`)
                                                    })}
                                                    >{char}</div>
                                                ))}
                                            </div>
                                        ))}
                                </div>
                            </>
                            )}
                            {area.level === "Y" && (<>
                                
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: `repeat(${area.x_length}, 1fr)`,
                                    gridTemplateRows: `repeat(${area.y_length}, 1fr)`,
                                }}>
                                    
                                        {Array.from({length:area.y_length}, (_, index2) => area.allowed_chars.split('').map((char, index) => {
                                            if(char == " ") return <div key={index*index2+area.name} />;
                                            return (
                                                <div key={index} style={{
                                                    boxSizing: 'border-box',
                                                    width: `${scale - 2.25}px`,
                                                    height: `${scale - 2.025}px`,
                                                    margin: '1px',
                                                    fontSize: `${(scale / 1.5) - 0.8}px`,
                                                }} 
                                                onClick={() => handleCharClick(char, `${area.order}-${area.level}-${index2}`)}
                                                className={classNames("flex items-center justify-center border border-black dark:border-gray-200 rounded-full hover:bg-gray-700 hover:text-white dark:hover:bg-gray-50 dark:hover:text-black cursor-pointer",{
                                                    "bg-gray-700 text-white dark:bg-gray-50 dark:text-black": isCharSelected(char, `${area.order}-${area.level}-${index2}`),
                                                    "bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-400": !isCharSelected(char, `${area.order}-${area.level}-${index2}`)
                                                })}
                                                >{char}</div>
                                            )
                                        }))}
                                </div>
                            </>)}
                            </>)}
                            </div>
                        ))
                    })}
                    {areas.map((area, index) => {
                        if(area.name == "unknown" || area.name == "bracket") return null;
                        return ((
                            <div
                                key={index}
                                className={`tooltip-target absolute border ${areaColors.header} hover:opacity-80 transition-opacity`}
                                style={{
                                    left: `${area.x_start * scale}px`,
                                    top: `${(area.y_start - 2) * scale}px`,
                                    width: `${area.x_length * scale}px`,
                                    height: `${scale}px`,
                                    display: showNames ? 'flex' : 'none',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: `${(scale / 1.5) - 0.8}px`,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    
                                }}
                                data-pr-position="top"
                                data-pr-tooltip={showNames ? `${area.order}. ${area.name === "number" ? area.original_name : areaLabels[area.name]} ${area.lesson_id ? `(${area.lesson?.name})` : ''} (${area.x_start},${area.x_end +1}) - (${area.y_start},${area.y_end})`:null}
                            >
                                {area.name === "number" ? area.original_name : areaLabels[area.name]} {area.lesson_id ? `(${area.lesson?.name})` : ''} 
                                {area.name === "number" && area?.original_name && <span className="text-xs text-red-500">*</span>}
                            </div>
                        ))
                    })}
                </div>

                {/* X ekseni koordinatları */}
                <div className="absolute left-5 top-0 flex">
                    {[...Array(parseInt(paper_details.xl))].map((_, i) => (
                        <div key={i}
                            className="flex justify-center items-center text-gray-500 dark:text-gray-400"
                            style={{ width: `${scale}px`, height: '20px', fontSize: `${scale / 1.6}px` }}>
                            {i + 1}
                        </div>
                    ))}
                </div>

                {/* Y ekseni koordinatları */}
                <div className="absolute left-0 top-5 flex flex-col">
                    {[...Array(parseInt(paper_details.yl))].map((_, i) => (
                        <div key={i}
                            className="flex justify-center items-center text-gray-500 dark:text-gray-400"
                            style={{ width: '20px', height: `${scale}px`, fontSize: `${scale / 1.6}px` }}>
                            {i + 1}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
