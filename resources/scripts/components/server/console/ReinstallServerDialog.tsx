import { useEffect, useState } from 'react';
import { ServerContext } from '@/state/server';
import { reinstallServer } from '@/api/routes/server';
import { Actions, useStoreActions } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { httpErrorToHuman } from '@/api/http';
import tw from 'twin.macro';
import { Button } from '@/elements/button/index';
import { Dialog } from '@/elements/dialog';
import { useTranslation } from 'react-i18next';

export default () => {
    const { t } = useTranslation();
    const uuid = ServerContext.useStoreState(state => state.server.data!.uuid);
    const [modalVisible, setModalVisible] = useState(false);
    const { addFlash, clearFlashes } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const reinstall = () => {
        clearFlashes('settings');
        reinstallServer(uuid)
            .then(() => {
                addFlash({
                    key: 'settings',
                    type: 'success',
                    message: t('Your server has begun the reinstallation process.'),
                });
            })
            .catch(error => {
                console.error(error);

                addFlash({ key: 'settings', type: 'error', message: httpErrorToHuman(error) });
            })
            .then(() => setModalVisible(false));
    };

    useEffect(() => {
        clearFlashes();
    }, []);

    return (
        <>
            <Dialog.Confirm
                open={modalVisible}
                title={t('Confirm server reinstallation')}
                confirm={t('Yes, reinstall server')}
                onClose={() => setModalVisible(false)}
                onConfirmed={reinstall}
            >
                <div css={tw`text-sm rounded-lg p-4 bg-yellow-500/25 mb-4`}>
                    {t('Reinstalling your server will stop it, and then re-run the installation script that initially set it up.')}&nbsp;
                    <strong css={tw`font-medium`}>
                        {t('Some files may be deleted or modified during this process, please back up your data before continuing.')}
                    </strong>
                </div>
                {t('Your server will be stopped and some files may be deleted or modified during this process, are you sure you wish to continue?')}
            </Dialog.Confirm>
            <Button.Danger type={'button'} variant={Button.Variants.Secondary} onClick={() => setModalVisible(true)}>
                {t('Reinstall Server')}
            </Button.Danger>
        </>
    );
};
