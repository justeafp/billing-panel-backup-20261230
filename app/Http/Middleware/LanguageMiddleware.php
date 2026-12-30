<?php

namespace Everest\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Foundation\Application;
use Everest\Services\LocaleService;

class LanguageMiddleware
{
    /**
     * LanguageMiddleware constructor.
     */
    public function __construct(private Application $app)
    {
    }

    /**
     * Handle an incoming request and set the user's preferred language.
     */
    public function handle(Request $request, \Closure $next): mixed
    {
        $this->app->setLocale(app(LocaleService::class)->resolve($request->user()?->language));

        return $next($request);
    }
}
