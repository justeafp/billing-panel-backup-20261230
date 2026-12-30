<?php

namespace Everest\Services\Updates;

class ChangelogService
{
    public function path(): string
    {
        return (string) config('modules.updates.changelog', base_path('CHANGELOG.md'));
    }

    /**
     * Parse CHANGELOG.md into entries, newest first (the file keeps the newest on top).
     *
     * Each entry is "## <date> - <title>" followed by bullet points or text lines.
     *
     * @return array<int, array{title: string, date: string|null, items: string[]}>
     */
    public function entries(?string $path = null): array
    {
        $path = $path ?? $this->path();

        if (!is_file($path)) {
            return [];
        }

        $entries = [];
        $current = null;

        foreach (preg_split('/\R/', (string) file_get_contents($path)) as $line) {
            if (preg_match('/^##\s+(.+)$/', trim($line), $matches)) {
                if ($current !== null) {
                    $entries[] = $current;
                }

                $title = trim($matches[1]);
                $date = preg_match('/^(\d{4}-\d{2}-\d{2})/', $title, $dateMatch) ? $dateMatch[1] : null;

                $current = ['title' => $title, 'date' => $date, 'items' => []];

                continue;
            }

            if ($current === null) {
                continue;
            }

            $trimmed = rtrim($line);

            if ($trimmed === '' || preg_match('/^#\s/', $trimmed)) {
                continue;
            }

            if (preg_match('/^\s*[-*]\s+(.*)$/', $trimmed, $matches)) {
                $current['items'][] = $matches[1];

                continue;
            }

            $current['items'][] = $trimmed;
        }

        if ($current !== null) {
            $entries[] = $current;
        }

        return $entries;
    }

    /**
     * @return array{title: string, date: string|null, items: string[]}|null
     */
    public function latest(?string $path = null): ?array
    {
        return $this->entries($path)[0] ?? null;
    }
}
