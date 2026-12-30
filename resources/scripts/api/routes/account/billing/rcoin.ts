import http from '@/api/http';

export interface RcoinTransaction {
    id: number;
    amount: number;
    balance: number;
    type: string;
    description: string;
    createdAt: Date | null;
}

export interface RcoinTopup {
    id: number;
    amount: number;
    status: 'pending' | 'paid' | 'expired';
    checkoutUrl: string | null;
    createdAt: Date | null;
    paidAt: Date | null;
}

export interface RcoinWallet {
    balance: number;
    minTopup: number;
    maxTopup: number;
    transactions: RcoinTransaction[];
    topups: RcoinTopup[];
}

export const getRcoinWallet = (): Promise<RcoinWallet> => {
    return new Promise((resolve, reject) => {
        http.get('/api/client/billing/rcoin')
            .then(({ data }) =>
                resolve({
                    balance: Number(data.balance ?? 0),
                    minTopup: Number(data.min_topup ?? 1000),
                    maxTopup: Number(data.max_topup ?? 9999900),
                    transactions: (data.transactions ?? []).map((transaction: any) => ({
                        id: transaction.id,
                        amount: Number(transaction.amount),
                        balance: Number(transaction.balance),
                        type: transaction.type,
                        description: transaction.description,
                        createdAt: transaction.created_at ? new Date(transaction.created_at) : null,
                    })),
                    topups: (data.topups ?? []).map((topup: any) => ({
                        id: topup.id,
                        amount: Number(topup.amount),
                        status: topup.status,
                        checkoutUrl: topup.checkout_url,
                        createdAt: topup.created_at ? new Date(topup.created_at) : null,
                        paidAt: topup.paid_at ? new Date(topup.paid_at) : null,
                    })),
                }),
            )
            .catch(reject);
    });
};

export const createRcoinTopup = (amount: number): Promise<{ id: number; checkoutUrl: string | null }> => {
    return new Promise((resolve, reject) => {
        http.post('/api/client/billing/rcoin/topup', { amount })
            .then(({ data }) => resolve({ id: data.id, checkoutUrl: data.checkout_url ?? null }))
            .catch(reject);
    });
};
