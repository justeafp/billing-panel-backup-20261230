import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowTopRightOnSquareIcon, BanknotesIcon, ClockIcon } from '@heroicons/react/24/outline';
import PageContentBlock from '@/elements/PageContentBlock';
import { Button } from '@/elements/button';
import { Input } from '@/elements/inputs';
import FlashMessageRender from '@/elements/FlashMessageRender';
import useFlash from '@/plugins/useFlash';
import Money from '@/elements/billing/Money';
import { createRcoinTopup, getRcoinWallet, type RcoinWallet } from '@/api/routes/account/billing/rcoin';

const FLASH_KEY = 'account:billing:rcoin';

const QUICK_AMOUNTS = [1000, 3000, 5000, 10000, 25000, 50000];

const formatDate = (date: Date | null) =>
    date ? date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export default () => {
    const { t } = useTranslation();
    const { clearFlashes, clearAndAddHttpError, addFlash } = useFlash();
    const [wallet, setWallet] = useState<RcoinWallet>();
    const [amount, setAmount] = useState('3000');
    const [creating, setCreating] = useState(false);

    const load = () =>
        getRcoinWallet()
            .then(setWallet)
            .catch(error => clearAndAddHttpError({ key: FLASH_KEY, error }));

    useEffect(() => {
        clearFlashes(FLASH_KEY);
        load();
    }, []);

    // Keep refreshing while a top-up is waiting for its QRIS payment.
    useEffect(() => {
        if (!wallet?.topups.some(topup => topup.status === 'pending')) return;

        const interval = window.setInterval(() => load(), 20000);

        return () => window.clearInterval(interval);
    }, [wallet]);

    const submit = () => {
        clearFlashes(FLASH_KEY);
        setCreating(true);

        createRcoinTopup(Number(amount))
            .then(topup => {
                addFlash({
                    key: FLASH_KEY,
                    type: 'success',
                    message: t('Top-up invoice created. Finish the payment to add Rcoin.'),
                });

                if (topup.checkoutUrl) {
                    window.open(topup.checkoutUrl, '_blank', 'noopener');
                }

                return load();
            })
            .catch(error => clearAndAddHttpError({ key: FLASH_KEY, error }))
            .finally(() => setCreating(false));
    };

    const pending = wallet?.topups.find(topup => topup.status === 'pending');

    return (
        <PageContentBlock title={t('Rcoin')}>
            <div className={'mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'}>
                <div>
                    <h1 className={'text-2xl font-bold text-neutral-50'}>{t('Rcoin wallet')}</h1>
                    <p className={'mt-1 text-sm text-neutral-400'}>
                        {t('Top up once, then create, run and renew servers straight from your balance.')}
                    </p>
                </div>
                <Link to={'/account/billing/order'}>
                    <Button>{t('Browse plans')}</Button>
                </Link>
            </div>

            <FlashMessageRender byKey={FLASH_KEY} className={'mb-4'} />

            <div className={'grid gap-6 lg:grid-cols-3'}>
                <section className={'glass rounded-2xl p-6 lg:col-span-2'}>
                    <p className={'text-xs font-medium uppercase tracking-wide text-neutral-400'}>{t('Current balance')}</p>
                    <p className={'mt-2 text-4xl font-bold tracking-tight text-neutral-50'}>
                        {wallet ? <Money value={wallet.balance} /> : '…'}
                    </p>
                    <p className={'mt-2 text-xs text-neutral-500'}>
                        {t('Servers are charged per hour from this balance (Rp3.000 per GB per month = about Rp4,17 per hour for 1 GB).')}
                    </p>

                    {pending?.checkoutUrl && (
                        <div className={'mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3'}>
                            <span className={'flex items-center gap-2 text-sm text-amber-200'}>
                                <ClockIcon className={'h-4 w-4'} />
                                {t('Top-up waiting for payment')} · <Money value={pending.amount} />
                            </span>
                            <a
                                href={pending.checkoutUrl}
                                target={'_blank'}
                                rel={'noreferrer'}
                                className={'inline-flex items-center gap-1.5 text-sm font-medium text-theme-primary hover:underline'}
                            >
                                {t('Continue payment')} <ArrowTopRightOnSquareIcon className={'h-4 w-4'} />
                            </a>
                        </div>
                    )}
                </section>

                <section className={'glass rounded-2xl p-6'}>
                    <h2 className={'flex items-center gap-2 text-sm font-semibold text-neutral-100'}>
                        <BanknotesIcon className={'h-4 w-4 text-theme-primary'} /> {t('Top up Rcoin')}
                    </h2>
                    <p className={'mt-1 text-xs text-neutral-400'}>
                        {t('Minimum')} {wallet ? <Money value={wallet.minTopup} /> : 'Rp1.000'}.
                    </p>

                    <div className={'mt-4 grid grid-cols-3 gap-2'}>
                        {QUICK_AMOUNTS.map(value => (
                            <button
                                key={value}
                                type={'button'}
                                onClick={() => setAmount(String(value))}
                                className={
                                    'rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ' +
                                    (Number(amount) === value
                                        ? 'border-theme-primary bg-theme-primary/15 text-theme-primary'
                                        : 'border-white/10 bg-white/5 text-neutral-300 hover:border-white/20')
                                }
                            >
                                {value.toLocaleString('id-ID')}
                            </button>
                        ))}
                    </div>

                    <div className={'mt-3'}>
                        <Input.Text
                            type={'number'}
                            min={wallet?.minTopup ?? 1000}
                            max={wallet?.maxTopup ?? 9999900}
                            step={500}
                            value={amount}
                            onChange={(event: React.ChangeEvent<HTMLInputElement>) => setAmount(event.target.value)}
                            placeholder={'3000'}
                        />
                    </div>

                    <Button
                        className={'mt-3 w-full'}
                        onClick={submit}
                        loading={creating}
                        disabled={!amount || Number(amount) < (wallet?.minTopup ?? 1000)}
                    >
                        {t('Create top-up invoice')}
                    </Button>
                </section>
            </div>

            <section className={'glass mt-6 rounded-2xl p-6'}>
                <h2 className={'text-sm font-semibold text-neutral-100'}>{t('Balance history')}</h2>

                {!wallet ? (
                    <p className={'mt-3 text-sm text-neutral-500'}>…</p>
                ) : wallet.transactions.length === 0 ? (
                    <p className={'mt-3 text-sm text-neutral-500'}>{t('No Rcoin activity yet.')}</p>
                ) : (
                    <ul className={'mt-3 divide-y divide-white/5'}>
                        {wallet.transactions.map(transaction => (
                            <li key={transaction.id} className={'flex items-center justify-between gap-4 py-2.5 text-sm'}>
                                <div className={'min-w-0'}>
                                    <p className={'truncate text-neutral-200'}>{transaction.description}</p>
                                    <p className={'text-xs text-neutral-500'}>{formatDate(transaction.createdAt)}</p>
                                </div>
                                <span
                                    className={
                                        'shrink-0 font-mono tabular-nums ' +
                                        (transaction.amount < 0 ? 'text-red-400' : 'text-emerald-400')
                                    }
                                >
                                    {transaction.amount < 0 ? '−' : '+'}
                                    <Money value={Math.abs(transaction.amount)} />
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </PageContentBlock>
    );
};
