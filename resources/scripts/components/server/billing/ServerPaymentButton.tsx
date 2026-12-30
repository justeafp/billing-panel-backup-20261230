import useFlash from '@/plugins/useFlash';
import { Button } from '@/elements/button';
import { FormEvent, useEffect, useState } from 'react';
import { getRcoinWallet } from '@/api/routes/account/billing/rcoin';
import SpinnerOverlay from '@/elements/SpinnerOverlay';
import FlashMessageRender from '@/elements/FlashMessageRender';
import { createCheckoutSession } from '@/api/routes/account/billing/orders/process';
import { Product } from '@/api/definitions/account/billing';
import { ServerContext } from '@/state/server';
import { useStoreState } from '@/state/hooks';
import Money from '@/elements/billing/Money';
import BillingCycleSelector from '@/elements/billing/BillingCycleSelector';
import { BillingCycle, cycleDays, offersYearly, priceFor } from '@/lib/billing';
import { CreditCardIcon, WalletIcon } from '@heroicons/react/24/outline';
import Icon from '@/elements/Icon';

export default ({ product }: { product: Product }) => {
    const { clearFlashes, clearAndAddHttpError } = useFlash();

    const settings = useStoreState(s => s.everest.data!.billing);
    const server = ServerContext.useStoreState(state => state.server.data!);
    const [loading, setLoading] = useState<boolean>(false);
    const [rcoinBalance, setRcoinBalance] = useState<number>(0);

    const canBillYearly = offersYearly(product);
    const [selectedCycle, setSelectedCycle] = useState<BillingCycle>(server.billingCycle);
    const cycle: BillingCycle = canBillYearly ? selectedCycle : 'monthly';

    useEffect(() => {
        getRcoinWallet()
            .then(wallet => setRcoinBalance(wallet.balance))
            .catch(() => setRcoinBalance(0));
    }, []);

    const pay = (method: 'qris' | 'rcoin') => {
        clearFlashes('server:billing:payment');
        setLoading(true);

        createCheckoutSession(
            product.id,
            undefined,
            Number(server.internalId),
            undefined,
            undefined,
            undefined,
            cycle,
            method,
        )
            .then(url => window.location.assign(url))
            .catch(error => clearAndAddHttpError({ key: 'server:billing:payment', error }))
            .finally(() => setLoading(false));
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        pay('qris');
    };

    const days = cycleDays(cycle, settings.renewal.days);
    const updatedRenewalDate = new Date(server.renewalDate!.getTime() + days * 24 * 60 * 60 * 1000);

    return (
        <form onSubmit={handleSubmit}>
            <SpinnerOverlay visible={loading} />
            <FlashMessageRender byKey={'server:billing:payment'} className={'mb-4'} />
            {canBillYearly && (
                <div className={'mb-4'}>
                    <BillingCycleSelector product={product} selected={cycle} setSelected={setSelectedCycle} />
                </div>
            )}
            <p className={'mb-4'}>
                Renewing your server now for <Money value={priceFor(product, cycle)} /> will add another {days} days to
                your server, making your renewal date {new Date(updatedRenewalDate).toLocaleDateString()} (+
                {days} days).
            </p>
            <div className={'flex flex-wrap justify-end gap-2'}>
                <Button className={'mt-4'} size={Button.Sizes.Large}>
                    Pay Now <Icon icon={CreditCardIcon} className={'ml-2'} />
                </Button>
                {rcoinBalance >= priceFor(product, cycle) && (
                    <Button
                        type={'button'}
                        variant={Button.Variants.Secondary}
                        className={'mt-4'}
                        size={Button.Sizes.Large}
                        onClick={() => pay('rcoin')}
                    >
                        Rcoin · <Money value={rcoinBalance} /> <Icon icon={WalletIcon} className={'ml-2'} />
                    </Button>
                )}
            </div>
        </form>
    );
};
