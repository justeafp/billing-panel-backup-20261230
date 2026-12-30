<?php

namespace Everest\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Everest\Services\Updates\ChangelogService;

class NotifyUpdateCommand extends Command
{
    protected $signature = 'rensth:notify-update
        {--file= : Path to the changelog file (defaults to CHANGELOG.md).}
        {--webhook= : Discord webhook URL to post to (defaults to the configured one).}
        {--dry-run : Print the payload instead of sending it.}';

    protected $description = 'Post the newest CHANGELOG.md entry to the Discord update webhook.';

    public function handle(): int
    {
        $path = $this->option('file') ?: config('modules.updates.changelog');

        if (!is_string($path) || !is_file($path)) {
            $this->error("Changelog not found at {$path}.");

            return self::FAILURE;
        }

        $entry = (new ChangelogService())->latest((string) $path);

        if ($entry === null) {
            $this->error('No "## <date> - <title>" entry found in the changelog.');

            return self::FAILURE;
        }

        $title = $entry['title'];
        $lines = array_map(fn (string $item) => '• ' . $item, $entry['items']);

        $description = implode("\n", $lines);
        if ($description === '') {
            $description = 'No details were written for this update.';
        }

        if (mb_strlen($description) > 4000) {
            $description = mb_substr($description, 0, 3990) . "\n…(dipotong)";
        }

        $payload = [
            'username' => 'Rensth Updates',
            'embeds' => [[
                'title' => mb_substr('Update ' . $title, 0, 250),
                'url' => config('modules.updates.repository'),
                'description' => $description,
                'color' => 0xdc2626,
                'timestamp' => now()->toIso8601String(),
                'footer' => ['text' => 'Rensth Panel · CHANGELOG.md'],
            ]],
        ];

        if ($this->option('dry-run')) {
            $this->line(json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

            return self::SUCCESS;
        }

        $url = $this->webhookUrl();

        if ($url === '') {
            $this->error('No webhook URL configured. Set UPDATE_WEBHOOK_URL or pass --webhook=.');

            return self::FAILURE;
        }

        $response = Http::asJson()->post($url, $payload);

        if (!$response->successful()) {
            $this->error("Discord rejected the webhook ({$response->status()}): {$response->body()}");

            return self::FAILURE;
        }

        $this->info("Sent \"{$title}\" to the update webhook.");

        return self::SUCCESS;
    }

    private function webhookUrl(): string
    {
        $url = $this->option('webhook') ?: config('modules.updates.discord_webhook');
        $url = trim((string) $url);

        // Discord's "/github" suffix expects GitHub's payload format; we send a native
        // embed, so strip it when someone pastes the GitHub-flavoured URL.
        if (str_ends_with($url, '/github')) {
            $url = substr($url, 0, -strlen('/github'));
        }

        return $url;
    }
}
