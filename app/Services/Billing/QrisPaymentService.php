<?php

namespace Everest\Services\Billing;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Everest\Exceptions\DisplayException;

/**
 * Client for the QRIS payment API (compatible with pay.akaexe.my.id).
 *
 * The merchant API key is sent as a Bearer token. Creating a payment also requires
 * an Idempotency-Key so retries with the same payload return the same invoice.
 */
class QrisPaymentService
{
    /**
     * Create a QRIS invoice and return the gateway response (id, checkoutUrl, statusUrl, ...).
     */
    public function create(string $description, int $amount, string $idempotencyKey): object
    {
        if ($amount < 1 || $amount > 9999900) {
            throw new DisplayException('The order total must be between Rp1 and Rp9.999.900 to be paid with QRIS.');
        }

        $response = $this->client()
            ->withHeaders(['Idempotency-Key' => $idempotencyKey])
            ->post('/api/v1/payments', [
                'description' => $description,
                'amount' => $amount,
            ]);

        if (!in_array($response->status(), [200, 201], true)) {
            throw new DisplayException('Unable to create a QRIS payment: ' . $this->errorMessage($response));
        }

        return $response->object();
    }

    /**
     * Fetch the current status of a QRIS invoice (pending, paid or expired).
     */
    public function status(string $id): object
    {
        $response = $this->client()->get('/api/v1/payments/' . urlencode($id) . '/status');

        if ($response->status() !== 200) {
            throw new DisplayException('Unable to check the QRIS payment status: ' . $this->errorMessage($response));
        }

        return $response->object();
    }

    private function client(): PendingRequest
    {
        $key = (string) config('modules.billing.qris.api_key');

        if ($key === '') {
            throw new DisplayException('The QRIS API key has not been configured.');
        }

        return Http::baseUrl(rtrim((string) config('modules.billing.qris.base_url'), '/'))
            ->withToken($key)
            ->acceptJson()
            ->asJson()
            ->timeout((int) config('modules.billing.qris.timeout', 15));
    }

    private function errorMessage(Response $response): string
    {
        return (string) ($response->json('message') ?? $response->json('error') ?? ('HTTP ' . $response->status()));
    }
}
