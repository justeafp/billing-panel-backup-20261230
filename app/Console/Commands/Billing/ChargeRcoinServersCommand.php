<?php

namespace Everest\Console\Commands\Billing;

use Everest\Models\Server;
use Illuminate\Console\Command;
use Everest\Exceptions\DisplayException;
use Everest\Models\Billing\RcoinTransaction;
use Everest\Services\Billing\RcoinService;
use Everest\Services\Servers\SuspensionService;

/**
 * Charges every active server one hour of its product rate from the owner's
 * Rcoin balance and extends the server's paid-until date by that hour.
 *
 * Servers that already have prepaid time (a monthly order, for example) are
 * skipped until their renewal date is within an hour. When the balance cannot
 * cover the next hour the server is suspended, exactly like an overdue invoice.
 */
class ChargeRcoinServersCommand extends Command
{
    protected $signature = 'rcoin:charge-servers {--dry-run : Show what would be charged without moving balances}';

    protected $description = 'Charge hourly Rcoin billing for active servers and extend their renewal dates.';

    /** Never catch up more than a day of missed hours in one run. */
    private const MAX_CATCH_UP_HOURS = 24;

    public function handle(RcoinService $rcoin, SuspensionService $suspension): int
    {
        $dryRun = (bool) $this->option('dry-run');
        $charged = 0;
        $suspended = 0;

        $servers = Server::query()
            ->whereNotNull('billing_product_id')
            ->whereNotNull('renewal_date')
            ->with('product')
            ->get();

        foreach ($servers as $server) {
            $product = $server->product;

            if (!$product || !$product->isPaid()) {
                continue;
            }

            $rate = $rcoin->hourlyRate($product);

            if ($rate <= 0) {
                continue;
            }

            $renewal = $server->renewal_date->copy();
            $hours = 0;

            while ($renewal->lessThanOrEqualTo(now()->addHour()) && $hours < self::MAX_CATCH_UP_HOURS) {
                $renewal->addHour();
                $hours++;
            }

            if ($hours === 0) {
                continue;
            }

            $cost = round($rate * $hours, 4);
            $owner = $server->user;

            if ($dryRun) {
                $this->line("server {$server->id}: {$hours}h x Rp{$rate} = Rp{$cost} (saldo Rp" . $rcoin->balance($owner) . ')');

                continue;
            }

            try {
                $rcoin->debit(
                    $owner,
                    $cost,
                    RcoinTransaction::TYPE_HOURLY,
                    "Server {$server->name} ({$hours} jam)",
                    'server:' . $server->id,
                    ['server_id' => $server->id, 'hours' => $hours, 'rate' => $rate]
                );
            } catch (DisplayException $exception) {
                // Prepaid time has not run out yet: try again on the next run.
                if (!$server->renewal_date->isPast()) {
                    continue;
                }

                if (!$server->isSuspended()) {
                    $suspension->toggle($server, SuspensionService::ACTION_SUSPEND);
                    $suspended++;
                    $this->warn("server {$server->id}: saldo tidak cukup, server disuspend.");
                }

                continue;
            }

            $server->update(['renewal_date' => $renewal->toDateTimeString()]);

            if ($server->isSuspended()) {
                $suspension->toggle($server, SuspensionService::ACTION_UNSUSPEND);
            }

            $charged++;
        }

        $this->info("Rcoin hourly billing: {$charged} server ditagih, {$suspended} disuspend.");

        return self::SUCCESS;
    }
}
