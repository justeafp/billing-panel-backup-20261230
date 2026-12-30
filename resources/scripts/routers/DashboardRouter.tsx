import { Suspense, useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { NotFound } from '@/elements/ScreenBlock';
import Spinner from '@/elements/Spinner';
import routes from '@/routers/routes';
import { getTransitionKey } from '@/routers/routes/utils';
import { useStoreState } from '@/state/hooks';
import { usePersistedState } from '@/plugins/usePersistedState';
import Sidebar from '@/elements/Sidebar';
import {
    CogIcon,
    ComputerDesktopIcon,
    ArrowTopRightOnSquareIcon,
    ArrowRightStartOnRectangleIcon,
    PuzzlePieceIcon,
} from '@heroicons/react/24/outline';
import Avatar from '@/elements/Avatar';
import MobileSidebar from '@/elements/MobileSidebar';
import { CustomLink } from '@definitions/admin';
import { getLinks } from '@/api/getLinks';
import http from '@/api/http';
import NavigationBar from '@/elements/NavigationBar';
import DashboardContainer from '@account/DashboardContainer';
import PageTransition from '@/elements/transitions/PageTransition';
import { useTranslation } from 'react-i18next';

function DashboardRouter() {
    const { t } = useTranslation();
    const location = useLocation();
    const user = useStoreState(s => s.user.data!);
    const { name, logo } = useStoreState(s => s.settings.data!);
    const [links, setLinks] = useState<CustomLink[] | null>();
    const flags = useStoreState(state => state.everest.data!);
    const [collapsed, setCollapsed] = usePersistedState<boolean>(`sidebar_user_${user.uuid}`, false);

    useEffect(() => {
        getLinks().then(setLinks).catch();
    }, []);

    const onTriggerLogout = () => {
        http.post('/auth/logout').finally(() => {
            // @ts-expect-error this is valid
            window.location = '/';
        });
    };

    return (
        <div className={'h-screen flex'}>
            {' '}
            <MobileSidebar>
                <MobileSidebar.Home />
                {routes.account
                    .filter(route => route.name && (!route.condition || route.condition(flags)))
                    .map(route => (
                        <MobileSidebar.Link
                            key={route.route}
                            icon={route.icon ?? PuzzlePieceIcon}
                            text={t(route.name)}
                            linkTo={route.path !== '' ? `/account/${route.path}` : ''}
                            end={route.end}
                        />
                    ))}
                {(user.rootAdmin || user.admin_role_id) && (
                    <MobileSidebar.Link icon={CogIcon} text={t('Admin')} linkTo={'/admin'} />
                )}
            </MobileSidebar>
            <Sidebar className={'flex-none glass-nav'} $collapsed={collapsed}>
                <div
                    className={
                        'h-16 w-full flex flex-col items-center justify-center mt-1 mb-3 select-none cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95'
                    }
                    onClick={() => setCollapsed(!collapsed)}
                >
                    {!collapsed ? (
                        <h1 className={'text-xl text-neutral-50 whitespace-nowrap font-header font-semibold tracking-tight'}>
                            {name}
                            <span className={'r-wordmark-dot'} />
                        </h1>
                    ) : (
                        <div
                            className={
                                'mt-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] font-header text-lg font-semibold text-neutral-100'
                            }
                        >
                            <img src={logo?.toString() || '/favicons/logo.svg'} className={'w-6'} alt={'Logo'} />
                        </div>
                    )}
                </div>
                <Sidebar.Wrapper>
                    <NavLink to={'/'} end className={'mb-2'}>
                        <ComputerDesktopIcon />
                        <span>{t('Dashboard')}</span>
                    </NavLink>
                    {routes.account
                        .filter(route => route.name && (!route.condition || route.condition(flags)))
                        .map(route => (
                            <NavLink to={`/account/${route.path}`} key={route.path} end={route.end}>
                                <Sidebar.Icon icon={route.icon ?? PuzzlePieceIcon} />
                                <span>{t(route.name)}</span>
                            </NavLink>
                        ))}
                </Sidebar.Wrapper>
                <span className={'mt-auto mb-3 mr-auto'}>
                    {!collapsed && (
                        <>
                            {links?.map(link => (
                                <a
                                    key={link.id}
                                    href={link.url}
                                    target={'_blank'}
                                    rel={'noreferrer'}
                                    className={'group'}
                                >
                                    <ArrowTopRightOnSquareIcon
                                        className={
                                            'transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
                                        }
                                    />
                                    <span>{link.name}</span>
                                </a>
                            ))}
                        </>
                    )}
                    {(user.rootAdmin || user.admin_role_id) && (
                        <NavLink to={'/admin'}>
                            <CogIcon />
                            <span className={collapsed ? 'hidden' : ''}>{t('Settings')}</span>
                        </NavLink>
                    )}
                    <NavLink to={'/'} onClick={onTriggerLogout}>
                        <ArrowRightStartOnRectangleIcon />
                        <span className={collapsed ? 'hidden' : ''}>{t('Logout')}</span>
                    </NavLink>
                </span>
                <Sidebar.User>
                    <span className="flex items-center rounded-full ring-1 ring-white/10 transition-all duration-200 hover:ring-theme-primary/40 hover:scale-105">
                        <Avatar.User />
                    </span>
                    <div className={'flex flex-col min-w-0 ml-3'}>
                        <span
                            className={
                                'font-sans font-medium text-sm text-neutral-200 whitespace-nowrap leading-tight select-none'
                            }
                        >
                            {user.username}
                        </span>
                        <span className={'text-xs text-neutral-500 truncate'}>{user.email}</span>
                    </div>
                </Sidebar.User>
            </Sidebar>
            <div className={'flex-1 overflow-x-hidden pb-20 md:pb-0'}>
                <NavigationBar />
                <Suspense fallback={<Spinner centered />}>
                    <AnimatePresence mode={'wait'} initial={false}>
                        <Routes
                            location={location}
                            key={getTransitionKey(
                                [
                                    '/',
                                    ...routes.account
                                        .filter(route => !route.condition || route.condition(flags))
                                        .map(({ route }) => `/account/${route}`.replace(/\/$/, '')),
                                ],
                                location.pathname,
                            )}
                        >
                            <Route
                                path=""
                                element={
                                    <PageTransition>
                                        <DashboardContainer />
                                    </PageTransition>
                                }
                            />
                            {routes.account
                                .filter(route => !route.condition || route.condition(flags))
                                .map(({ route, component: Component }) => (
                                    <Route
                                        key={route}
                                        path={`/account/${route}`.replace(/\/$/, '')}
                                        element={
                                            <PageTransition>
                                                <Component />
                                            </PageTransition>
                                        }
                                    />
                                ))}
                            <Route
                                path="*"
                                element={
                                    <PageTransition>
                                        <NotFound />
                                    </PageTransition>
                                }
                            />
                        </Routes>
                    </AnimatePresence>
                </Suspense>
            </div>
        </div>
    );
}

export default DashboardRouter;
