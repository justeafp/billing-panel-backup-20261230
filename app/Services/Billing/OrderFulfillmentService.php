<?php

namespace Everest\Services\Billing;

use Everest\Models\Server;
use Everest\Models\User;
use Everest\Models\Billing\Order;
use Everest\Models\Billing\Product;
use Everest\Models\Billing\BillingException;
use Everest\Exceptions\DisplayException;

/**
 * Completes a paid order by deploying, renewing or upgrading the server it
 * refers to. Shared by the checkout confirmation endpoint and the QRIS
 * payment poller so both paths behave identically.
 */
class OrderFulfillmentService
{
    public function __construct(
        private UpgradeService $upgradeService,
        private ServerRenewalService $renewalService,
        private ServerDeploymentService $deploymentService,
    ) {
    }

    public function fulfill(Order $order, User $user, array $metadata = []): ?Server
    {
        $product = Product::findOrFail($order->product_id);
        $server = $order->server;

        try {
            if ($order->type !== Order::TYPE_NEW && !$server instanceof Server) {
                throw new DisplayException('The server for this order could not be found.');
            }

            switch ($order->type) {
                case Order::TYPE_RENEWAL:
                    $server = $this->renewalService->handle($server, $order->metadata['billing_cycle'] ?? null);
                    break;
                case Order::TYPE_NEW:
                    $server = $this->deploymentService->handle($user, $product, $metadata, $order);
                    $order->assignServer($server);
                    break;
                case Order::TYPE_UPGRADE:
                    $server = $this->upgradeService->handle($server, $product);
                    break;
                default:
                    break;
            }

            $order->setStatus(Order::STATUS_PROCESSED);
        } catch (\Throwable $exception) {
            $order->setStatus(Order::STATUS_FAILED);

            BillingException::create([
                'order_id' => $order->id,
                'exception_type' => BillingException::TYPE_DEPLOYMENT,
                'title' => 'Deployment or renewal of server failed',
                'description' => $exception->getMessage(),
            ]);

            throw $exception;
        }

        return $server;
    }
}
