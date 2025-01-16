

import { locale, addLocale, updateLocaleOption, updateLocaleOptions, localeOption, localeOptions } from 'primereact/api';
import trLocale from '@/Utils/locale.json';
const AppLayout = (props) => {
    addLocale('tr', trLocale);
    locale('tr');
    return (
        <div>
            {props.children}
        </div>
    );
};

export default AppLayout;