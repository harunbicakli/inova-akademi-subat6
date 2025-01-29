import React, { useState, useEffect } from 'react';
import MainLayout from '@/Layouts/MainLayout';
import { Card } from 'primereact/card';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight, oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { usePage, Head } from '@inertiajs/react';
import { Button } from 'primereact/button';
import { Sidebar } from 'primereact/sidebar';
import { Ripple } from 'primereact/ripple';

const Index = ({ tree }) => {
    const [selectedFile, setSelectedFile] = useState(() => {
        const file = tree.find(item => item.type === 'file');
        return file ? file : null;
    });
    const [sidebarVisible, setSidebarVisible] = useState(false);
    const [folders, setFolders] = useState([]);
    const [files, setFiles] = useState([]);
    const darkMode = false;

    useEffect(() => {
        // Tree yapısını dosya ve klasörlere ayır
        const tempFolders = [];
        const tempFiles = [];

        tree.forEach(item => {
            if (item.type === 'folder') {
                tempFolders.push(item);
            } else {
                tempFiles.push(item);
            }
        });

        setFolders(tempFolders);
        setFiles(tempFiles);
    }, [tree]);

    const customStyle = {
        padding: '1rem',
        borderRadius: '0.5rem',
        margin: '1rem 0',
        fontSize: '0.875rem',
        lineHeight: '1.5',
        background: darkMode ? '#1e1e1e' : '#f6f8fa'
    };

    const renderMenuItem = (item) => {
        if (item.type === 'folder') {
            return (
                <div key={item.key} className="mb-4">
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium mb-2">
                        <i className="pi pi-folder text-yellow-600 dark:text-yellow-500" />
                        {item.label}
                    </div>
                    <div className="pl-4 border-l-2 border-gray-200 dark:border-gray-700">
                        {item.children?.map(child => (
                            <div
                                key={child.key}
                                onClick={() => {
                                    setSelectedFile(child);
                                    setSidebarVisible(false);
                                }}
                                className={`p-ripple flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                                    selectedFile?.key === child.key
                                        ? 'bg-primary-50 text-primary-700 dark:bg-gray-800 dark:text-primary-400'
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                                }`}
                            >
                                <i className="pi pi-file text-gray-500 dark:text-gray-400" />
                                {child.label}
                                <Ripple />
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <div
                key={item.key}
                onClick={() => {
                    setSelectedFile(item);
                    setSidebarVisible(false);
                }}
                className={`p-ripple flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                    selectedFile?.key === item.key
                        ? 'bg-primary-50 text-primary-700 dark:bg-gray-800 dark:text-primary-400'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
            >
                <i className="pi pi-file text-gray-500 dark:text-gray-400" />
                {item.label}
                <Ripple />
            </div>
        );
    };

    return (
        <>
            <Head title="Dokümantasyon" />
            
            {/* Ana içerik */}
            <div>
                <Card>
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2">
                            <Button
                                icon={`pi ${sidebarVisible ? 'pi-times' : 'pi-bars'}`}
                                onClick={() => setSidebarVisible(!sidebarVisible)}
                                text
                                size="small"
                            />
                            {selectedFile ? (
                                <h1 className="text-xl font-bold m-0">{selectedFile.label}</h1>
                            ) : (
                                <h1 className="text-xl font-bold m-0">Dokümantasyon</h1>
                            )}
                        </div>
                    </div>
                    {selectedFile ? (
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                            <ReactMarkdown 
                                remarkPlugins={[remarkGfm]}
                                components={{
                                    code({node, inline, className, children, ...props}) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        return !inline && match ? (
                                            <SyntaxHighlighter
                                                style={darkMode ? oneDark : oneLight}
                                                language={match[1]}
                                                PreTag="div"
                                                customStyle={customStyle}
                                                {...props}
                                            >
                                                {String(children).replace(/\n$/, '')}
                                            </SyntaxHighlighter>
                                        ) : (
                                            <code className={`${className} ${darkMode ? 'bg-gray-800' : 'bg-gray-100'} rounded px-1 py-0.5`} {...props}>
                                                {children}
                                            </code>
                                        );
                                    }
                                }}
                            >
                                {selectedFile.data}
                            </ReactMarkdown>
                        </div>
                    ) : (
                        <div className="text-gray-500 dark:text-gray-400 text-center py-8">
                            Lütfen görüntülemek istediğiniz dosyayı seçin
                        </div>
                    )}
                </Card>
            </div>

            {/* Sidebar */}
            <Sidebar 
                visible={sidebarVisible} 
                onHide={() => setSidebarVisible(false)}
                position="left"
                className="p-0 w-80"
                showCloseIcon={false}
                modal={false}
                dismissable={false}
            >
                <div className="p-4">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold">Dokümanlar</h2>
                    </div>
                    
                    {/* Klasörler */}
                    {folders.map(folder => renderMenuItem(folder))}
                    
                    {/* Dosyalar */}
                    {files.length > 0 && (
                        <div className="mt-4">
                            <div className="text-gray-700 dark:text-gray-300 font-medium mb-2">
                                Diğer Dosyalar
                            </div>
                            <div className="space-y-1">
                                {files.map(file => renderMenuItem(file))}
                            </div>
                        </div>
                    )}
                </div>
            </Sidebar>
        </>
    );
};

Index.layout = page => <MainLayout children={page} />;

export default Index;