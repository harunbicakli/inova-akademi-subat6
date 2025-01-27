import{V as d,j as r,h as m}from"./app-C_h_-9E3.js";import{B as b}from"./button.esm-CvN_vPKk.js";import{C as u}from"./card.esm-Dvm-mArF.js";import{M as x}from"./message.esm-DBZ18Mbo.js";import{T as p}from"./tag.esm-BfrAdjdx.js";import"./ripple.esm-D_orC0oa.js";import"./index.esm-C8K3Y5U7.js";import"./index.esm-DcxrWIrB.js";function z(){const{workingHours:a}=d().props,{workingDays:s,dayNames:t,slotTypes:g,institutionId:o}=a,i=(l,e)=>{const c=new Date(`2000-01-01T${l}`),n=new Date(`2000-01-01T${e}`);return Math.round((n-c)/(1e3*60))};return r.jsxs("div",{className:"flex flex-col gap-4",children:[r.jsx(x,{severity:"info",icon:"pi pi-info-circle",content:"Çalışma saatleri ders ve teneffüs zamanlarının tanımlanması için kullanılır. Ders Programı değildir."}),s.length?r.jsx("div",{className:"overflow-x-auto pb-2 custom-horizontal-scroll",children:r.jsx("div",{className:"inline-flex gap-4 min-w-full px-[1px] pb-4",style:{width:s.length*296},children:s.map(l=>r.jsxs(u,{title:t[l.day_of_week]+` (${l.slots.length})`,className:`shadow-md dark:bg-gray-800 ${l.is_active?"":"opacity-60"} w-[280px]`,children:[r.jsxs("div",{className:"text-sm text-gray-600 dark:text-gray-400 mb-3",children:[l.start_time," - ",l.end_time]}),l.slots.length>0?r.jsx("div",{className:"flex flex-col gap-2 max-h-[300px] overflow-y-auto custom-vertical-scroll pr-2",children:l.slots.map(e=>r.jsxs("div",{className:`p-2.5 rounded-lg ${e.type==="lesson"?"bg-green-50 border border-green-200 dark:bg-green-900/30 dark:border-green-700":"bg-yellow-50 border border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-700"}`,children:[r.jsx("div",{className:"font-medium dark:text-gray-100",children:e.name||(e.type==="lesson"?"Ders":"Teneffüs")}),r.jsxs("div",{className:"text-sm text-gray-600 dark:text-gray-400",children:[e.start_time," - ",e.end_time]}),r.jsx(p,{value:`${i(e.start_time,e.end_time)} dakika`,severity:e.type==="lesson"?"success":"warning",className:"mt-1"})]},e.id))}):r.jsx("div",{className:"text-center text-gray-500 dark:text-gray-400 py-3",children:"Henüz slot eklenmemiş"})]},l.id))})}):r.jsxs("div",{className:"border border-blue-200 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-800 flex items-center gap-2 text-blue-700 dark:text-blue-200",children:[r.jsx("i",{className:"pi pi-info-circle text-lg"}),r.jsx("span",{children:"Henüz çalışma günü tanımlanmamış."})]}),r.jsx("style",{jsx:!0,children:`
                .custom-horizontal-scroll {
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }
                .custom-horizontal-scroll::-webkit-scrollbar {
                    height: 8px;
                }
                .custom-horizontal-scroll::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 4px;
                }
                .custom-horizontal-scroll::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 4px;
                    border: 2px solid #f1f5f9;
                }
                .dark .custom-horizontal-scroll {
                    scrollbar-color: #475569 #1e293b;
                }
                .dark .custom-horizontal-scroll::-webkit-scrollbar-track {
                    background: #1e293b;
                }
                .dark .custom-horizontal-scroll::-webkit-scrollbar-thumb {
                    background-color: #475569;
                    border: 2px solid #1e293b;
                }

                .custom-vertical-scroll {
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }
                .custom-vertical-scroll::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-vertical-scroll::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 3px;
                }
                .custom-vertical-scroll::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 3px;
                }
                .dark .custom-vertical-scroll {
                    scrollbar-color: #475569 #1e293b;
                }
                .dark .custom-vertical-scroll::-webkit-scrollbar-track {
                    background: #1e293b;
                }
                .dark .custom-vertical-scroll::-webkit-scrollbar-thumb {
                    background-color: #475569;
                }
            `}),r.jsx("div",{className:"flex justify-end",children:r.jsx(b,{label:s.length?"Görüntüle & Düzenle":"Çalışma Saatleri Ekle",icon:s.length?"pi pi-arrow-right":"pi pi-plus",size:"small",onClick:()=>m.visit(route("admin.institutions.working-hours.index",o))})})]})}export{z as default};
