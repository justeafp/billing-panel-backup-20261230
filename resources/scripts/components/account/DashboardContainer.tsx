import { useEffect, useState } from 'react';
import { type Server } from '@definitions/server';
import getServers from '@/api/getServers';
import ServerRow from '@account/ServerRow';
import PageContentBlock from '@/elements/PageContentBlock';
import useFlash from '@/plugins/useFlash';
import { useStoreState } from 'easy-peasy';
import { usePersistedState } from '@/plugins/usePersistedState';
import Switch from '@/elements/Switch';
import tw from 'twin.macro';
import useSWR from 'swr';
import { PaginatedResult } from '@/api/http';
import Pagination from '@/elements/Pagination';
import { Link, useLocation } from 'react-router-dom';
import ContentBox from '@/elements/ContentBox';
import FlashMessageRender from '@/elements/FlashMessageRender';
import NotFoundSvg from '@/assets/images/not_found.svg';
import DashboardAlert from '@account/DashboardAlert';
import ServerSvg from '@/assets/images/themed/ServerSvg';
import { Button } from '@/elements/button';
import { getServerGroups } from '@/api/routes/server/groups';
import { type ServerGroup } from '@definitions/server';
import ServerGroupDialog, { VisibleDialog } from '@account/groups/ServerGroupDialog';
import ActivityLogContainer from './activity/ActivityLogContainer';
import classNames from 'classnames';
import { colors } from '@/lib/theme';
import { ArrowRightCircleIcon, ListBulletIcon } from '@heroicons/react/24/outline';
import Icon from '@/elements/Icon';
import { useTranslation } from 'react-i18next';

export default () => {
    const { t } = useTranslation();
    const { search } = useLocation();
    const defaultPage = Number(new URLSearchParams(search).get('page') || '1');

    const [open, setOpen] = useState<VisibleDialog>({ open: 'none', serverId: undefined });
    const [groups, setGroups] = useState<ServerGroup[]>([]);
    const [page, setPage] = useState(!isNaN(defaultPage) && defaultPage > 0 ? defaultPage : 1);
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const name = useStoreState(state => state.settings.data!.name);
    const uuid = useStoreState(state => state.user.data!.uuid);
    const user = useStoreState(state => state.user.data!);
    const billing = useStoreState(state => state.everest.data!.billing.enabled);
    const activityEnabled = useStoreState(state => state.settings.data!.activity.enabled.account);
    const [showOnlyAdmin, setShowOnlyAdmin] = usePersistedState(`${uuid}:show_all_servers`, false);

    const { data: servers, error } = useSWR<PaginatedResult<Server>>(
        ['/api/client/servers', showOnlyAdmin && user.rootAdmin, page],
        () => getServers({ page, type: showOnlyAdmin && user.rootAdmin ? 'admin' : undefined, per_page: 5 }),
    );

    useEffect(() => {
        getServerGroups()
            .then(data => setGroups(data))
            .catch(() => console.error());
    }, []);

    useEffect(() => {
        if (!servers) return;
        if (servers.pagination.currentPage > 1 && !servers.items.length) {
            setPage(1);
        }
    }, [servers?.pagination.currentPage]);

    useEffect(() => {
        // Don't use react-router to handle changing this part of the URL, otherwise it
        // triggers a needless re-render. We just want to track this in the URL incase the
        // user refreshes the page.
        window.history.replaceState(null, document.title, `/${page <= 1 ? '' : `?page=${page}`}`);
    }, [page]);

    useEffect(() => {
        if (error) clearAndAddHttpError({ key: 'dashboard', error });
        if (!error) clearFlashes('dashboard');
    }, [error]);

    return (
        <PageContentBlock title={t('Welcome to :name', { name })}>
            <div className={'flex flex-wrap items-end justify-between gap-4 mt-6 mb-8'}>
                <div>
                    <span className={'r-eyebrow'}>{t('Dashboard')}</span>
                    <h1 className={'mt-2 font-header text-2xl lg:text-[2rem] font-semibold tracking-tight text-neutral-50'}>
                        {t('Welcome back, :name', { name: user.username })}
                    </h1>
                    <p className={'mt-1 text-sm text-neutral-500'}>
                        {name} &middot; {user.email}
                    </p>
                </div>
                <div className={'flex items-center gap-2 text-xs text-neutral-500'}>
                    <span className={'inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.03] px-3 py-1.5'}>
                        <span className={'h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400/60'} />
                        t('Panel online')
                    </span>
                </div>
            </div>
            <DashboardAlert />
            {open && <ServerGroupDialog open={open} setOpen={setOpen} groups={groups} setGroups={setGroups} />}
            <FlashMessageRender className={'my-4'} byKey={'dashboard'} />
            <div className={classNames('grid gap-6', activityEnabled ? '2xl:grid-cols-3' : '')}>
                <div className="relative overflow-x-auto 2xl:col-span-2">
                    <h2 css={tw`text-neutral-200 mb-3 px-1 text-lg font-semibold flex items-center justify-between gap-3`}>
                        <div className={'inline-flex items-center'}>
                            {user.rootAdmin && (
                                <div className={'mr-3'}>
                                    <Switch
                                        name={'show_all_servers'}
                                        defaultChecked={showOnlyAdmin}
                                        onChange={() => setShowOnlyAdmin(s => !s)}
                                    />
                                </div>
                            )}
                            {showOnlyAdmin ? t('Other Servers') : t('Your Servers')}
                            <span
                                className={
                                    'ml-2 inline-flex items-center rounded-full border border-white/5 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium tabular-nums text-neutral-400'
                                }
                            >
                                {servers?.pagination.total ?? servers?.items.length ?? 0}
                            </span>
                        </div>
                        <Button.Text
                            size={Button.Sizes.Small}
                            onClick={() => setOpen({ open: 'index' })}
                        >
                            <Icon icon={ListBulletIcon} />
                        </Button.Text>
                    </h2>
                    {!servers || servers.items.length < 1 ? (
                        <ContentBox>
                            <div className={'text-gray-400'}>
                                <div className={'grid lg:grid-cols-2 gap-8 p-6 items-center'}>
                                    <ServerSvg color={colors.primary} />
                                    <div>
                                        <h1 className={'text-neutral-100 text-xl font-semibold'}>{t('Deploy your first server')}</h1>
                                        <div className={'mt-2 text-sm text-neutral-400 leading-relaxed'}>
                                            It looks like you have no servers deployed to your account.&nbsp;
                                            {billing ? (
                                                <>
                                                    With our billing portal, you can configure and purchase a new server
                                                    plan and choose options like amount of CPU, memory and which game
                                                    you&apos;d like to run.
                                                    <div className={'mt-4'}>
                                                        <Link to={'/account/billing/order'}>
                                                            <Button className={'font-medium'}>
                                                                {t('View Options')}
                                                                <Icon icon={ArrowRightCircleIcon} className={'ml-2'} />
                                                            </Button>
                                                        </Link>
                                                    </div>
                                                </>
                                            ) : (
                                                <>Think this is a mistake? Please contact our support team.</>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </ContentBox>
                    ) : (
                        <Pagination data={servers} onPageSelect={setPage}>
                            {({ items }) =>
                                items.length > 0 ? (
                                    items.map((server, _index) => (
                                        <>
                                            <ServerRow
                                                key={server.uuid}
                                                server={server}
                                                setOpen={setOpen}
                                                group={groups.find(x => x.id === server.groupId)}
                                            />
                                        </>
                                    ))
                                ) : (
                                    <div className={'glass w-full rounded-xl'}>
                                        <div className={'px-6 py-4 text-gray-300'}>
                                            <div css={tw`flex justify-center`}>
                                                <div css={tw`w-full sm:w-3/4 md:w-1/2 rounded-lg text-center relative`}>
                                                    <img src={NotFoundSvg} css={tw`w-2/3 h-auto select-none mx-auto`} />
                                                    <h2 css={tw`mt-10 mb-6 text-white font-medium text-xl`}>
                                                        {t('No servers could be found.')}
                                                    </h2>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            }
                        </Pagination>
                    )}
                </div>
                {activityEnabled && (
                    <ContentBox title={t('Account Activity')}>
                        <ActivityLogContainer />
                    </ContentBox>
                )}
            </div>
        </PageContentBlock>
    );
};
