import PageContentBlock from '@/elements/PageContentBlock';
import { useContext, useEffect, useState } from 'react';
import useFlash from '@/plugins/useFlash';
import AdminTable, {
    ContentWrapper,
    Loading,
    NoItems,
    Pagination,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
    useTableHooks,
} from '@/elements/AdminTable';
import CopyOnClick from '@/elements/CopyOnClick';
import { formatDistanceToNowStrict } from 'date-fns';
import { cancelOrder, getAllOrders, useGetOrders } from '@/api/routes/account/billing/orders';
import { Context as OrderContext } from '@/api/routes/account/billing/orders/index';
import { OrderFilters } from '@/api/routes/account/billing/orders/types';
import { Order } from '@definitions/account/billing';
import StatTile from '@/elements/billing/StatTile';
import Money from '@/elements/billing/Money';
import InvoiceIcon from './InvoiceIcon';
import { Link } from 'react-router-dom';
import { StatusBadge, TypeLabel } from '@/elements/billing/badges';
import { ClockIcon, DocumentCurrencyDollarIcon, ServerIcon, WalletIcon } from '@heroicons/react/24/outline';
import { Button } from '@/elements/button';
import { useTranslation } from 'react-i18next';

function OrderTable({ server_id }: { server_id?: number }) {
    const { t } = useTranslation();
    const { data: orders, error, mutate } = useGetOrders();
    const { clearFlashes, clearAndAddHttpError, addFlash } = useFlash();
    const [cancelling, setCancelling] = useState<number | null>(null);
    const { setPage, setFilters, sort, setSort, sortDirection } = useContext(OrderContext);

    const onSearch = (query: string): Promise<void> => {
        return new Promise(resolve => {
            if (query.length < 2) {
                setFilters(null);
            } else {
                setFilters({ name: query });
            }
            return resolve();
        });
    };

    useEffect(() => {
        clearFlashes();

        if (error) {
            clearAndAddHttpError({ key: 'billing:orders', error });
        }
    }, [error]);

    useEffect(() => {
        if (server_id) {
            setFilters({ server_id });
        }
    }, []);

    // Keep pending payments fresh: the QRIS poller finishes orders in the background.
    useEffect(() => {
        if (!orders?.items.some(order => order.status === 'pending')) return;

        const interval = window.setInterval(() => mutate(), 30000);

        return () => window.clearInterval(interval);
    }, [orders, mutate]);

    const cancel = (order: Order) => {
        if (!window.confirm(t('Cancel this order? The payment page will stop working.'))) return;

        setCancelling(order.id);
        clearFlashes();

        cancelOrder(order.id)
            .then(() => {
                addFlash({ key: 'billing:orders', type: 'success', message: t('Order cancelled.') });
                return mutate();
            })
            .catch(error => clearAndAddHttpError({ key: 'billing:orders', error }))
            .finally(() => setCancelling(null));
    };

    return (
        <AdminTable>
            <ContentWrapper onSearch={onSearch}>
                <Pagination data={orders} onPageSelect={setPage}>
                    <div className={`overflow-x-auto`}>
                        <table className={`w-full table-auto`}>
                            <TableHead>
                                <TableHeader
                                    name={'ID'}
                                    direction={sort === 'id' ? (sortDirection ? 1 : 2) : null}
                                    onClick={() => setSort('id')}
                                />
                                <TableHeader
                                    name={t('Total Price')}
                                    direction={sort === 'total' ? (sortDirection ? 1 : 2) : null}
                                    onClick={() => setSort('total')}
                                />
                                <TableHeader name={t('Description')} />
                                <TableHeader
                                    name={t('Created At')}
                                    direction={sort === 'created_at' ? (sortDirection ? 1 : 2) : null}
                                    onClick={() => setSort('created_at')}
                                />
                                <TableHeader name={t('Payment State')} />
                                <TableHeader
                                    name={t('Order Type')}
                                    direction={sort === 'type' ? (sortDirection ? 1 : 2) : null}
                                    onClick={() => setSort('type')}
                                />
                                {!server_id && <TableHeader name={t('Active Service')} />}
                                <TableHeader name={t('Invoice')} />
                                <TableHeader name={t('Actions')} />
                            </TableHead>
                            <TableBody>
                                {orders !== undefined &&
                                    orders.items.length > 0 &&
                                    orders.items.map(order => (
                                        <TableRow key={order.id}>
                                            <td className={`px-6 text-sm text-neutral-200 text-left whitespace-nowrap`}>
                                                <CopyOnClick text={order.id}>
                                                    <code className={`font-mono bg-black/30 rounded py-1 px-2`}>
                                                        {order.id}
                                                    </code>
                                                </CopyOnClick>
                                            </td>
                                            <td className={'px-6 py-4 text-white font-bold'}>
                                                <Money value={order.total} />
                                            </td>
                                            <td className={'px-6 py-4'}>{order.description}</td>
                                            <td className={'px-6 py-4'}>
                                                {formatDistanceToNowStrict(order.created_at, { addSuffix: true })}
                                            </td>
                                            <td className={'px-6 py-4 text-left'}>
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className={'pr-12 py-4 text-center'}>
                                                <TypeLabel type={order.type} />
                                            </td>
                                            {!server_id && (
                                                <td className={'px-6 py-4 text-left ml-4'}>
                                                    {order.relationships.server ? (
                                                        <Link
                                                            to={`/server/${order.relationships.server.id}`}
                                                            className={'text-neutral-200 hover:text-theme-primary'}
                                                        >
                                                            {order.relationships.server.name}
                                                        </Link>
                                                    ) : (
                                                        <span className={'text-neutral-500'}>—</span>
                                                    )}
                                                </td>
                                            )}
                                            <td className={'px-6 py-4 text-center'}>
                                                <InvoiceIcon order={order} />
                                            </td>
                                            <td className={'px-6 py-4'}>
                                                {order.status === 'pending' ? (
                                                    <div className={'flex flex-wrap items-center gap-2'}>
                                                        {order.metadata?.checkout_url && (
                                                            <a
                                                                href={order.metadata.checkout_url}
                                                                target={'_blank'}
                                                                rel={'noreferrer'}
                                                            >
                                                                <Button.Text size={Button.Sizes.Small}>
                                                                    {t('Continue payment')}
                                                                </Button.Text>
                                                            </a>
                                                        )}
                                                        <Button.Danger
                                                            size={Button.Sizes.Small}
                                                            disabled={cancelling === order.id}
                                                            onClick={() => cancel(order)}
                                                        >
                                                            {t('Cancel')}
                                                        </Button.Danger>
                                                    </div>
                                                ) : (
                                                    <span className={'text-neutral-500'}>—</span>
                                                )}
                                            </td>
                                        </TableRow>
                                    ))}
                            </TableBody>
                        </table>
                        {orders === undefined ? <Loading /> : orders.items.length < 1 ? <NoItems /> : null}
                    </div>
                </Pagination>
            </ContentWrapper>
        </AdminTable>
    );
}

function BillingStats() {
    const { t } = useTranslation();
    const [orders, setOrders] = useState<Order[] | undefined>();

    useEffect(() => {
        getAllOrders()
            .then(setOrders)
            .catch(error => console.error(error));
    }, []);

    const activeServerIds = new Set<number>();
    let monthlyRecurring = 0;
    let lifetimeSpend = 0;
    let pending = 0;

    (orders || []).forEach(order => {
        if (order.status === 'pending') pending++;
        if (order.status === 'processed') lifetimeSpend += order.total;

        if (order.server_id && order.relationships.server && !activeServerIds.has(order.server_id)) {
            activeServerIds.add(order.server_id);
            monthlyRecurring += order.total;
        }
    });

    return (
        <div className={'grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8'}>
            <StatTile
                icon={ServerIcon}
                label={t('Active Services')}
                value={orders === undefined ? '...' : activeServerIds.size}
            />
            <StatTile
                icon={WalletIcon}
                label={t('Monthly Recurring')}
                value={orders === undefined ? '...' : <Money value={monthlyRecurring} />}
            />
            <StatTile
                icon={DocumentCurrencyDollarIcon}
                label={t('Lifetime Spend')}
                value={orders === undefined ? '...' : <Money value={lifetimeSpend} />}
            />
            <StatTile icon={ClockIcon} label={t('Pending Orders')} value={orders === undefined ? '...' : pending} />
        </div>
    );
}

export default ({ server_id }: { server_id?: number }) => {
    const { t } = useTranslation();
    const hooks = useTableHooks<OrderFilters>();

    return !server_id ? (
        <PageContentBlock
            title={t('Billing Activity')}
            header
            description={t('View and manage the active and previous subscriptions you have created.')}
            showFlashKey={'billing:orders'}
        >
            <BillingStats />
            <OrderContext.Provider value={hooks}>
                <OrderTable />
            </OrderContext.Provider>
        </PageContentBlock>
    ) : (
        <OrderContext.Provider value={hooks}>
            <OrderTable server_id={server_id} />
        </OrderContext.Provider>
    );
};
