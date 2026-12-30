<?php

namespace Everest\Services\Billing;

use Everest\Models\User;
use Illuminate\Support\Str;
use Everest\Models\Billing\Product;
use Illuminate\Support\Facades\DB;
use Everest\Models\Billing\RcoinTopup;
use Everest\Exceptions\DisplayException;
use Everest\Models\Billing\RcoinTransaction;

/**
 * The Rcoin wallet: every customer has a prepaid balance that can be topped up
 * via QRIS and is spent on creating, running and renewing servers.
 *
 * Hourly rates are derived from the monthly price so a product that costs
 * Rp3.000 per month costs exactly Rp3.000 spread over 720 hours (30 days).
 */
class RcoinService
{
    /** Smallest top-up accepted, in Rupiah. */
    public const MIN_TOPUP = 1000;

    /** Largest top-up accepted, matching the QRIS gateway limit. */
    public const MAX_TOPUP = 9999900;

    /** Hours in a 30-day month, used to turn a monthly price into an hourly rate. */
    public const HOURS_PER_MONTH = 720;

    public function __construct(private QrisPaymentService $qris)
    {
    }

    /**
     * Current balance of a customer, read fresh from the database.
     */
    public function balance(User $user): float
    {
        return (float) User::query()->whereKey($user->getKey())->value('rcoin_balance');
    }

    /**
     * Hourly cost of a product. Rp3.000/month becomes Rp4,1667/hour.
     */
    public function hourlyRate(Product $product): float
    {
        $monthly = (float) ($product->priceFor(Product::CYCLE_MONTHLY) ?? 0);

        return round($monthly / self::HOURS_PER_MONTH, 4);
    }

    /**
     * Credit a customer's wallet and record the movement.
     */
    public function credit(
        User $user,
        float $amount,
        string $type,
        string $description,
        ?string $reference = null,
        array $metadata = []
    ): RcoinTransaction {
        if ($amount <= 0) {
            throw new DisplayException('The amount to add must be greater than zero.');
        }

        return $this->apply($user, $amount, $type, $description, $reference, $metadata);
    }

    /**
     * Spend from a customer's wallet. Throws when the balance is too low.
     */
    public function debit(
        User $user,
        float $amount,
        string $type,
        string $description,
        ?string $reference = null,
        array $metadata = []
    ): RcoinTransaction {
        if ($amount <= 0) {
            throw new DisplayException('The amount to charge must be greater than zero.');
        }

        return $this->apply($user, -$amount, $type, $description, $reference, $metadata);
    }

    /**
     * Move the balance atomically: the user row is locked so two charges can
     * never spend the same Rcoin twice.
     */
    private function apply(
        User $user,
        float $amount,
        string $type,
        string $description,
        ?string $reference,
        array $metadata
    ): RcoinTransaction {
        return DB::transaction(function () use ($user, $amount, $type, $description, $reference, $metadata) {
            $locked = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();
            $balance = round((float) $locked->rcoin_balance + $amount, 4);

            if ($balance < 0) {
                throw new DisplayException(
                    'Saldo Rcoin kamu tidak cukup. Saldo sekarang Rp' . number_format((float) $locked->rcoin_balance, 0, ',', '.') . '.'
                );
            }

            User::query()->whereKey($locked->getKey())->update(['rcoin_balance' => $balance]);

            return RcoinTransaction::create([
                'user_id' => $locked->id,
                'amount' => round($amount, 4),
                'balance' => $balance,
                'type' => $type,
                'description' => $description,
                'reference' => $reference,
                'metadata' => $metadata ?: null,
            ]);
        });
    }

    /**
     * Create a QRIS invoice to top the wallet up. Returns the pending top-up
     * with its checkout URL.
     */
    public function startTopup(User $user, float $amount): RcoinTopup
    {
        if ($amount < self::MIN_TOPUP) {
            throw new DisplayException('Minimal top-up Rcoin adalah Rp' . number_format(self::MIN_TOPUP, 0, ',', '.') . '.');
        }

        if ($amount > self::MAX_TOPUP) {
            throw new DisplayException('Maksimal top-up Rcoin adalah Rp' . number_format(self::MAX_TOPUP, 0, ',', '.') . '.');
        }

        $invoice = $this->qris->create(
            'Top-up Rcoin ' . $user->username,
            (int) round($amount),
            'rcoin-' . $user->id . '-' . Str::uuid()
        );

        return RcoinTopup::create([
            'user_id' => $user->id,
            'amount' => $amount,
            'transaction_id' => 'qris:' . $invoice->id,
            'status' => RcoinTopup::STATUS_PENDING,
            'checkout_url' => $invoice->checkoutUrl ?? null,
            'expires_at' => isset($invoice->expiresAt) ? $invoice->expiresAt : null,
            'metadata' => [
                'qris_id' => $invoice->id,
                'status_url' => $invoice->statusUrl ?? null,
            ],
        ]);
    }

    /**
     * Credit a top-up once its payment is confirmed. Safe to call twice: a
     * paid top-up is ignored.
     */
    public function completeTopup(RcoinTopup $topup): bool
    {
        // Lock the invoice, credit the wallet and mark it paid in one transaction
        // so a crash can never credit the same top-up twice.
        return DB::transaction(function () use ($topup) {
            $fresh = RcoinTopup::query()->whereKey($topup->id)->lockForUpdate()->first();

            if (!$fresh || $fresh->status !== RcoinTopup::STATUS_PENDING) {
                return false;
            }

            $this->credit(
                $fresh->user,
                (float) $fresh->amount,
                RcoinTransaction::TYPE_TOPUP,
                'Top-up Rcoin ' . self::format((float) $fresh->amount),
                'topup:' . $fresh->id,
                ['topup_id' => $fresh->id]
            );

            $fresh->update(['status' => RcoinTopup::STATUS_PAID, 'paid_at' => now()]);

            return true;
        });
    }

    /**
     * Human-readable Rupiah amount.
     */
    public static function format(float $amount): string
    {
        return 'Rp' . number_format($amount, 0, ',', '.');
    }
}
