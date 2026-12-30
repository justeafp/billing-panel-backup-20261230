<?php

namespace Everest\Services;

class LocaleService
{
    /**
     * Locales that the Panel ships with.
     */
    public const SUPPORTED = ['en', 'id'];

    /**
     * Resolve the locale to use for a request.
     *
     * A language explicitly chosen by the user always wins. Otherwise the
     * visitor's country (provided by Cloudflare as CF-IPCountry) and browser
     * language are used, falling back to the application default.
     */
    public function resolve(?string $userLanguage = null): string
    {
        if ($userLanguage && in_array($userLanguage, self::SUPPORTED, true)) {
            return $userLanguage;
        }

        $request = request();

        $country = strtoupper((string) $request?->header('CF-IPCountry', ''));
        if ($country === 'ID') {
            return 'id';
        }

        $accept = strtolower((string) $request?->header('Accept-Language', ''));
        if (str_starts_with($accept, 'id')) {
            return 'id';
        }

        return config('app.locale', 'en');
    }
}
