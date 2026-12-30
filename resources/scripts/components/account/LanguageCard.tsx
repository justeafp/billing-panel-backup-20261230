import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ContentBox from '@/elements/ContentBox';
import { useStoreActions, useStoreState } from '@/state/hooks';
import useFlash from '@/plugins/useFlash';
import { updateAccountLanguage } from '@/api/routes/account';
import { LOCALES, isLocale, setAutomaticLocale, setLocale } from '@/i18n';

export default () => {
    const { t } = useTranslation();
    const { addFlash, clearFlashes, clearAndAddHttpError } = useFlash();
    const user = useStoreState(state => state.user.data!);
    const updateUserData = useStoreActions(actions => actions.user.updateUserData);
    const [value, setValue] = useState<string>(user.language || '');

    const save = (language: string) => {
        clearFlashes('account:language');
        setValue(language);

        updateAccountLanguage(language || null)
            .then(() => {
                updateUserData({ language });

                if (isLocale(language)) {
                    setLocale(language);
                } else {
                    setAutomaticLocale();
                }

                addFlash({
                    key: 'account:language',
                    type: 'success',
                    message: t('Language updated.'),
                });
            })
            .catch(error => {
                setValue(user.language || '');
                clearAndAddHttpError({ key: 'account:language', error });
            });
    };

    return (
        <ContentBox title={t('Language')} showFlashes={'account:language'}>
            <label className={'block text-xs font-medium uppercase tracking-wide text-gray-400'} htmlFor={'language'}>
                {t('Language')}
            </label>
            <select
                id={'language'}
                value={value}
                onChange={event => save(event.target.value)}
                className={
                    'mt-2 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-neutral-100 outline-none transition-colors focus:border-theme-primary'
                }
            >
                <option value={''}>{t('Automatic (by location)')}</option>
                {Object.entries(LOCALES).map(([code, label]) => (
                    <option key={code} value={code}>
                        {label}
                    </option>
                ))}
            </select>
            <p className={'mt-2 text-xs text-gray-400'}>
                {t('Choose the language used across the Panel. Automatic follows your location and browser.')}
            </p>
        </ContentBox>
    );
};
