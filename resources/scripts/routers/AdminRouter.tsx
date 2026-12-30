import { useStoreState } from 'easy-peasy';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Avatar from '@/elements/Avatar';
import Sidebar from '@/elements/Sidebar';
import AdminIndicators from '@admin/AdminIndicators';
import { usePersistedState } from '@/plugins/usePersistedState';
import MobileSidebar from '@/elements/MobileSidebar';
import Pill from '@/elements/Pill';
import ErrorBoundary from '@/elements/ErrorBoundary';
import AdminPermissionRoute from '@/elements/AdminPermissionRoute';
import { hasAdminPermission } from '@/plugins/adminPermissions';
import routes from './routes';
import { getTransitionKey } from './routes/utils';
import Spinner from '@/elements/Spinner';
import { NotFound } from '@/elements/ScreenBlock';
import { PuzzlePieceIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/outline';
import { Fragment, useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageTransition from '@/elements/transitions/PageTransition';
import { useTranslation } from 'react-i18next';

function AdminRouter() {
    const { t } = useTranslation();
    const location = useLocation();
    const user = useStoreState(state => state.user.data!);
    const settings = useStoreState(state => state.settings.data!);
    const adminPermissions = useStoreState(state => state.user.data!.adminPermissions);

    const activityEnabled: boolean = settings.activity.enabled.admin;

    const categories = ['general', 'modules', 'management', 'services'] as const;
    const [collapsed, setCollapsed] = usePersistedState<boolean>(`sidebar_admin_${user.uuid}`, false);
    const [query, setQuery] = useState('');

    const matchesQuery = (name?: string): boolean =>
        !query.trim() || (!!name && t(name).toLowerCase().includes(query.trim().toLowerCase()));

    const canAccess = (route: (typeof routes.admin)[number]): boolean =>
        hasAdminPermission(adminPermissions, route.permission);

    return (
        <div className={'h-screen flex'}>
            {settings.indicators && <AdminIndicators />}
            <MobileSidebar>
                <MobileSidebar.Home />
                {routes.admin
                    .filter(
                        route =>
                            route.name &&
                            (!route.condition || route.condition({ activityEnabled })) &&
                            canAccess(route),
                    )
                    .map(route => (
                        <MobileSidebar.Link
                            key={route.route}
                            icon={route.icon ?? PuzzlePieceIcon}
                            text={t(route.name)}
                            linkTo={route.path}
                            end={route.end}
                        />
                    ))}
            </MobileSidebar>
            <Sidebar className={'flex-none glass-nav'} $collapsed={collapsed}>
                <div
                    className={
                        'h-16 w-full flex flex-col items-center justify-center my-6 select-none cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95'
                    }
                    onClick={() => setCollapsed(!collapsed)}
                >
                    {!collapsed ? (
                        <h1 className={'text-2xl text-neutral-50 whitespace-nowrap font-medium'}>{settings.name}</h1>
                    ) : (
                        <img
                            src={settings.logo?.toString() || '/favicons/logo.svg'}
                            className={'mt-4 w-12'}
                            alt={'Logo'}
                        />
                    )}
                </div>
                <Sidebar.Wrapper $admin>
                    <NavLink to="/" className={'mb-[18px]'}>
                        <Sidebar.Icon icon={ArrowUturnLeftIcon} />
                        <span>{t('Return')}</span>
                    </NavLink>
                    {!collapsed && (
                        <label className={'relative mx-3 mb-3 block'}>
                            <MagnifyingGlassIcon
                                className={'pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500'}
                            />
                            <input
                                value={query}
                                onChange={event => setQuery(event.target.value)}
                                placeholder={t('Search menu…')}
                                className={
                                    'w-full rounded-lg border border-white/10 bg-white/5 py-1.5 pl-8 pr-3 text-xs text-neutral-200 placeholder:text-neutral-600 transition-colors focus:border-theme-primary/50 focus:outline-none'
                                }
                            />
                        </label>
                    )}
                    {categories.map(category => {
                        const categoryRoutes = routes.admin.filter(
                            route =>
                                route.category === category &&
                                route.name &&
                                (!route.condition || route.condition({ activityEnabled })) &&
                                canAccess(route) &&
                                matchesQuery(route.name),
                        );
                        if (categoryRoutes.length === 0) return null;

                        return (
                            <Fragment key={category}>
                                <Sidebar.Section>{t(category[0]!.toUpperCase() + category.slice(1))}</Sidebar.Section>
                                {categoryRoutes.map(route => (
                                    <NavLink
                                        to={`/admin/${route.path}`.replace(/\/$/, '')}
                                        key={route.path}
                                        end={route.end}
                                    >
                                        <Sidebar.Icon icon={route.icon ?? PuzzlePieceIcon} />
                                        <span>{t(route.name)}</span>
                                    </NavLink>
                                ))}
                            </Fragment>
                        );
                    })}
                </Sidebar.Wrapper>
                <Sidebar.User className={'mt-auto py-3'}>
                    <span className="flex items-center rounded-full ring-2 ring-transparent transition-all duration-200 hover:ring-white/10 hover:scale-105">
                        <Avatar.User />
                    </span>
                    <div className={'flex flex-col ml-3'}>
                        <span className={'font-sans font-normal text-xs text-gray-300 leading-tight select-none'}>
                            <div className={'w-full flex justify-between mb-1'}>
                                <p className={'text-sm text-gray-400'}>{t('Welcome,')}</p>
                                <Pill size={'xsmall'} type={'info'}>
                                    {user.roleName === 'None' ? t('Root Admin') : user.roleName}
                                </Pill>
                            </div>
                            {user.email}
                        </span>
                    </div>
                </Sidebar.User>
            </Sidebar>
            <div className={'flex-1 overflow-x-hidden px-6 pt-6 lg:px-10 lg:pt-8 xl:px-16 xl:pt-12'}>
                <div className={'w-full flex flex-col mx-auto'} style={{ maxWidth: '86rem' }}>
                    <ErrorBoundary>
                        <AnimatePresence mode={'wait'} initial={false}>
                            <Routes
                                location={location}
                                key={getTransitionKey(
                                    routes.admin.map(({ route }) => `/admin/${route}`.replace(/\/$/, '')),
                                    location.pathname,
                                )}
                            >
                                {routes.admin.map(({ route, permission, component: Component }) => (
                                    <Route
                                        key={route}
                                        path={route}
                                        element={
                                            <AdminPermissionRoute permission={permission}>
                                                <PageTransition>
                                                    <Spinner.Suspense>
                                                        <Component />
                                                    </Spinner.Suspense>
                                                </PageTransition>
                                            </AdminPermissionRoute>
                                        }
                                    />
                                ))}
                                <Route
                                    path={'*'}
                                    element={
                                        <PageTransition>
                                            <NotFound />
                                        </PageTransition>
                                    }
                                />
                            </Routes>
                        </AnimatePresence>
                    </ErrorBoundary>
                </div>
            </div>
        </div>
    );
}

export default AdminRouter;
