<?php

namespace Everest\Console\Commands\Billing;

use Illuminate\Console\Command;
use Everest\Models\Billing\Order;
use Illuminate\Support\Facades\DB;
use Everest\Models\Billing\RcoinTopup;
use Everest\Models\Billing\DiscountCode;
use Everest\Services\Billing\RcoinService;
use Everest\Services\Billing\QrisPaymentService;
use Everest\Services\Billing\OrderFulfillmentService;

/**
 * QRIS payments have no webhook, so paid orders are completed by polling the
 * gateway status from the scheduler. Each order is claimed atomically before
 * deployment so a payment can never be fulfilled twice.
 */
class ProcessQrisPaymentsCommand extends Command
{
    protected $signature = 'billing:process-qris';

    protected $description = 'Complete pending orders whose QRIS payment has been paid.';

    public function handle(QrisPaymentService $qris, OrderFulfillmentService $fulfillment, RcoinService $rcoin): int
    {
        $this->processTopups($qris, $rcoin);

        $orders = Order::query()
            ->where('status', Order::STATUS_PENDING)
            ->where('transaction_id', 'like', 'qris:%')
            ->orderBy('id')
            ->limit(25)
            ->get();

        foreach ($orders as $order) {
            $paymentId = substr((string) $order->transaction_id, 5);

            try {
                $payment = $qris->status($paymentId);
            } catch (\Throwable $exception) {
                $this->warn("Order {$order->id}: unable to check payment status ({$exception->getMessage()}).");

                continue;
            }

            $status = $payment->status ?? 'pending';

            if ($status === 'expired') {
                $order->setStatus(Order::STATUS_EXPIRED);
                $this->line("Order {$order->id}: QRIS invoice expired.");

                continue;
            }

            if ($status !== 'paid') {
                continue;
            }

            $claimed = DB::transaction(function () use ($order) {
                $fresh = Order::query()->whereKey($order->id)->lockForUpdate()->first();

                if (!$fresh || $fresh->status !== Order::STATUS_PENDING) {
                    return null;
                }

                $fresh->setStatus(Order::STATUS_PROCESSING);

                $code = $fresh->metadata['discount_code'] ?? null;

                if (!empty($code)) {
                    $discount = DiscountCode::query()->where('code', $code)->lockForUpdate()->first();

                    if ($discount && $discount->isValid()) {
                        $discount->use();
                    }
                }

                return $fresh;
            });

            if (!$claimed) {
                continue;
            }

            try {
                $metadata = [
                    'node_id' => (string) ($claimed->metadata['node_id'] ?? ''),
                    'egg_id' => (string) ($claimed->metadata['egg_id'] ?? ''),
                    'variables' => $claimed->metadata['variables'] ?? '[]',
                ];

                $fulfillment->fulfill($claimed, $claimed->user, $metadata);
                $this->info("Order {$claimed->id}: payment received, server processed.");
            } catch (\Throwable $exception) {
                $this->error("Order {$claimed->id}: processing failed ({$exception->getMessage()}).");
            }
        }

        return self::SUCCESS;
    }

    /**
     * Credit wallet top-ups whose QRIS invoice has been paid.
     */
    private function processTopups(QrisPaymentService $qris, RcoinService $rcoin): void
    {
        $topups = RcoinTopup::query()
            ->where('status', RcoinTopup::STATUS_PENDING)
            ->where('transaction_id', 'like', 'qris:%')
            ->orderBy('id')
            ->limit(25)
            ->get();

        foreach ($topups as $topup) {
            $paymentId = substr((string) $topup->transaction_id, 5);

            try {
                $payment = $qris->status($paymentId);
            } catch (\Throwable $exception) {
                $this->warn("Top-up {$topup->id}: unable to check payment status ({$exception->getMessage()}).");

                continue;
            }

            $status = $payment->status ?? 'pending';

            if ($status === 'expired') {
                $topup->update(['status' => RcoinTopup::STATUS_EXPIRED]);
                $this->line("Top-up {$topup->id}: QRIS invoice expired.");

                continue;
            }

            if ($status !== 'paid') {
                continue;
            }

            if ($rcoin->completeTopup($topup)) {
                $this->info("Top-up {$topup->id}: paid, Rcoin added.");
            }
        }
    }
}
