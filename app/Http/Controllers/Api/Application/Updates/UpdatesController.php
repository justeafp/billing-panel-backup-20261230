<?php

namespace Everest\Http\Controllers\Api\Application\Updates;

use Everest\Http\Controllers\Api\Application\ApplicationApiController;
use Everest\Services\Updates\ChangelogService;

class UpdatesController extends ApplicationApiController
{
    /**
     * Returns the parsed CHANGELOG.md entries for the admin update list.
     */
    public function __invoke(ChangelogService $changelog): array
    {
        return ['entries' => $changelog->entries()];
    }
}
