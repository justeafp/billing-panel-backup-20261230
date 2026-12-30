<?php

namespace Everest\Console\Commands;

use Throwable;
use Everest\Models\Server;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Everest\Repositories\Wings\DaemonPowerRepository;
use Everest\Repositories\Wings\DaemonServerRepository;

class ResourceGuardCommand extends Command
{
    protected $signature = 'rensth:resource-guard
        {--dry-run : Only report servers that are over the threshold, without restarting them.}';

    protected $description = 'Restarts running servers whose CPU or memory usage stays above the configured threshold.';

    public function handle(DaemonServerRepository $resources, DaemonPowerRepository $power): int
    {
        if (!config('modules.guard.enabled')) {
            $this->info('Resource guard is disabled.');

            return self::SUCCESS;
        }

        $threshold = (float) config('modules.guard.threshold', 85);
        $required = max(1, (int) config('modules.guard.checks', 2));
        $cooldown = max(1, (int) config('modules.guard.cooldown', 10));
        $dryRun = (bool) $this->option('dry-run');

        $checked = 0;
        $restarted = 0;

        Server::query()->chunkById(25, function ($servers) use ($resources, $power, $threshold, $required, $cooldown, $dryRun, &$checked, &$restarted) {
            foreach ($servers as $server) {
                if ($server->isSuspended()) {
                    continue;
                }

                try {
                    $stats = $resources->setServer($server)->getDetails();
                } catch (Throwable $exception) {
                    $this->warn("{$server->name}: tidak bisa membaca statistik ({$exception->getMessage()})");

                    continue;
                }

                $checked++;
                $strikeKey = "resource-guard:strikes:{$server->uuid}";
                $cooldownKey = "resource-guard:cooldown:{$server->uuid}";

                $state = $stats['state'] ?? 'offline';
                if ($state !== 'running') {
                    Cache::forget($strikeKey);

                    continue;
                }

                $usage = $stats['utilization'] ?? [];
                $memoryBytes = (float) ($usage['memory_bytes'] ?? 0);
                $cpuAbsolute = (float) ($usage['cpu_absolute'] ?? 0);
                // Wings reports uptime in milliseconds.
                $uptimeSeconds = (int) round(((float) ($usage['uptime'] ?? 0)) / 1000);

                // Booting and installing spikes CPU and memory; give a server five
                // minutes to settle before judging its usage.
                if ($uptimeSeconds < 300) {
                    Cache::forget($strikeKey);

                    continue;
                }

                $memoryLimit = (int) $server->memory;
                $cpuLimit = (int) $server->cpu;

                // A limit of 0 means unlimited; CPU is then measured against one full core.
                $memoryPercent = $memoryLimit > 0 ? ($memoryBytes / ($memoryLimit * 1024 * 1024)) * 100 : 0;
                $cpuPercent = ($cpuAbsolute / max($cpuLimit > 0 ? $cpuLimit : 100, 1)) * 100;

                if ($memoryPercent < $threshold && $cpuPercent < $threshold) {
                    Cache::forget($strikeKey);

                    continue;
                }

                $summary = sprintf(
                    '%s: CPU %.1f%% (%s%% limit), RAM %.1f%% (%s MiB limit)',
                    $server->name,
                    $cpuPercent,
                    $cpuLimit > 0 ? $cpuLimit : '∞',
                    $memoryPercent,
                    $memoryLimit > 0 ? $memoryLimit : '∞',
                );

                if ($dryRun) {
                    $this->line("[dry-run] {$summary} - akan di-restart");

                    continue;
                }

                $strikes = (int) Cache::get($strikeKey, 0) + 1;
                Cache::put($strikeKey, $strikes, now()->addMinutes(15));

                if ($strikes < $required) {
                    $this->line("{$summary} - pemeriksaan {$strikes}/{$required}");

                    continue;
                }

                if (Cache::has($cooldownKey)) {
                    $this->line("{$summary} - masih dalam cooldown, dilewati");

                    continue;
                }

                try {
                    $power->setServer($server)->send('restart');
                } catch (Throwable $exception) {
                    $this->error("{$server->name}: gagal restart ({$exception->getMessage()})");

                    continue;
                }

                Cache::put($cooldownKey, true, now()->addMinutes($cooldown));
                Cache::forget($strikeKey);
                $restarted++;

                $this->warn("{$summary} - di-restart otomatis");
                Log::warning('Resource guard restarted a server.', [
                    'server' => $server->uuid,
                    'cpu_percent' => round($cpuPercent, 2),
                    'memory_percent' => round($memoryPercent, 2),
                    'threshold' => $threshold,
                ]);
            }
        });

        $this->info("Selesai: {$checked} server diperiksa, {$restarted} di-restart." . ($dryRun ? ' (dry-run)' : ''));

        return self::SUCCESS;
    }
}
