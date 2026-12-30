<?php

namespace Everest\Http\Controllers\Api\Client\Billing;

use Illuminate\Http\Request;
use Everest\Models\Billing\RcoinTopup;
use Everest\Services\Billing\RcoinService;
use Everest\Models\Billing\RcoinTransaction;
use Everest\Http\Controllers\Api\Client\ClientApiController;
use Everest\Http\Requests\Api\Client\Billing\RcoinTopupRequest;

class RcoinController extends ClientApiController
{
    public function __construct(private RcoinService $rcoin)
    {
        parent::__construct();
    }

    /**
     * The wallet overview: balance, recent movements and pending top-ups.
     */
    public function index(Request $request): array
    {
        $user = $request->user();

        return [
            'balance' => $this->rcoin->balance($user),
            'min_topup' => RcoinService::MIN_TOPUP,
            'max_topup' => RcoinService::MAX_TOPUP,
            'transactions' => RcoinTransaction::query()
                ->where('user_id', $user->id)
                ->orderByDesc('id')
                ->limit(50)
                ->get()
                ->map(fn (RcoinTransaction $transaction) => [
                    'id' => $transaction->id,
                    'amount' => $transaction->amount,
                    'balance' => $transaction->balance,
                    'type' => $transaction->type,
                    'description' => $transaction->description,
                    'created_at' => $transaction->created_at?->toIso8601String(),
                ]),
            'topups' => RcoinTopup::query()
                ->where('user_id', $user->id)
                ->orderByDesc('id')
                ->limit(20)
                ->get()
                ->map(fn (RcoinTopup $topup) => [
                    'id' => $topup->id,
                    'amount' => $topup->amount,
                    'status' => $topup->status,
                    'checkout_url' => $topup->checkout_url,
                    'created_at' => $topup->created_at?->toIso8601String(),
                    'paid_at' => $topup->paid_at?->toIso8601String(),
                ]),
        ];
    }

    /**
     * Open a QRIS invoice to add Rcoin to the wallet.
     */
    public function topup(RcoinTopupRequest $request): array
    {
        $topup = $this->rcoin->startTopup($request->user(), (float) $request->input('amount'));

        return [
            'id' => $topup->id,
            'amount' => $topup->amount,
            'status' => $topup->status,
            'checkout_url' => $topup->checkout_url,
        ];
    }
}
