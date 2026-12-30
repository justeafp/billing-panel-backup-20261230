<?php

return [
    /*
     * Automatic resource guard.
     *
     * Every minute the panel reads each running server's live usage from Wings. When a
     * server stays above the threshold of its CPU or memory limit for a number of checks,
     * it is restarted automatically. Usage below the threshold is left untouched.
     */
    'enabled' => env('RESOURCE_GUARD_ENABLED', true),

    // Percentage of the server's CPU or memory limit that triggers a restart.
    'threshold' => (int) env('RESOURCE_GUARD_THRESHOLD', 85),

    // How many consecutive checks must exceed the threshold before restarting.
    'checks' => (int) env('RESOURCE_GUARD_CHECKS', 2),

    // Minutes to wait before the same server may be restarted again.
    'cooldown' => (int) env('RESOURCE_GUARD_COOLDOWN', 10),
];
