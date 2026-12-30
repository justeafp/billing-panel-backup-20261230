<?php

namespace Everest\Http\Controllers\Api\Client\Billing;

use Everest\Models\Egg;
use Everest\Models\Node;
use Stripe\StripeClient;
use Everest\Models\Server;
use Everest\Models\Billing\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Everest\Models\Billing\Product;
use Stripe\Exception\ApiErrorException;
use Everest\Exceptions\DisplayException;
use Everest\Models\Billing\DiscountCode;
use Everest\Models\Billing\BillingException;
use Everest\Services\Billing\PaymentService;
use Everest\Services\Billing\RcoinService;
use Everest\Services\Billing\UpgradeService;
use Everest\Models\Billing\RcoinTransaction;
use Everest\Services\Billing\DiscountService;
use Everest\Services\Billing\CreateOrderService;
use Everest\Services\Billing\QrisPaymentService;
use Everest\Services\Billing\OrderFulfillmentService;
use Everest\Services\Billing\ServerRenewalService;
use Everest\Services\Billing\ServerDeploymentService;
use Everest\Transformers\Api\Client\ServerTransformer;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Everest\Http\Controllers\Api\Client\ClientApiController;
use Everest\Transformers\Api\Client\DiscountCodeTransformer;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Everest\Http\Requests\Api\Client\Billing\CreateStripePaymentRequest;
use Everest\Http\Requests\Api\Client\Billing\ProcessStripePaymentRequest;
use Everest\Http\Requests\Api\Client\Billing\ValidateDiscountCodeRequest;

class StripeController extends ClientApiController
{
    private ?StripeClient $stripe = null;

    public function __construct(
        private UpgradeService $upgradeService,
        private PaymentService $paymentService,
        private DiscountService $discountService,
        private CreateOrderService $orderService,
        private ServerRenewalService $renewalService,
        private ServerDeploymentService $deploymentService,
        private QrisPaymentService $qrisPaymentService,
        private OrderFulfillmentService $fulfillmentService,
        private RcoinService $rcoinService,
    ) {
        parent::__construct();

        if (config('modules.billing.gateway') !== 'qris') {
            $this->stripe = app()->bound(StripeClient::class)
                ? app(StripeClient::class)
                : new StripeClient(config('modules.billing.keys.secret'));
        }
    }

    /**
     * Create a new checkout session based on the selected information.
     */
    public function create(CreateStripePaymentRequest $request): string
    {
        $price = null;
        $server = null;
        $deploymentFee = 0.0;
        $node_id = $request->input('node_id') ?? null;
        $product = Product::findOrFail($request->input('product_id'));

        if (!$product->isPaid()) {
            throw new DisplayException('You cannot create a checkout session for a free product.');
        }

        if ($node_id) {
            $node = Node::findOrFail($node_id);

            if (!$node->deployable) {
                throw new DisplayException('Paid servers cannot be deployed to this node.');
            }

            $deploymentFee = (float) ($node->deployment_fee ?? 0);
        } else {
            try {
                $server = $request->user()->servers()
                    ->where('id', $request->input('server_id'))
                    ->firstOrFail();
            } catch (ModelNotFoundException $exception) {
                throw new DisplayException('This server ID does not exist on your account.');
            }

            if ((int) $server->billing_product_id !== $product->id) {
                throw new DisplayException('A server can only be renewed using the product it is billed under.');
            }
        }

        $order_type = $server ? Order::TYPE_RENEWAL : Order::TYPE_NEW;
        // An egg is only chosen when deploying a new server; renewals keep the server's egg.
        $egg_id = $server ? null : $this->resolveEggSelection($product, $request->input('egg_id'));

        // Renewals stay on the server's current cycle unless the customer picks another one.
        // If that cycle is no longer offered for the product, fall back to monthly billing.
        $cycle = $request->input('billing_cycle');

        if (is_null($cycle)) {
            $cycle = $server->billing_cycle ?? Product::CYCLE_MONTHLY;

            if (is_null($product->priceFor($cycle))) {
                $cycle = Product::CYCLE_MONTHLY;
            }
        }

        $subtotal = $product->priceFor($cycle);

        if (is_null($subtotal)) {
            throw new DisplayException('This product cannot be billed yearly.');
        }

        $discountCode = $request->input('discount_code');

        if ($request->filled('discount_code')) {
            $price = $this->discountService->handle($subtotal, $discountCode);
        }

        $metadata = [
            'user_id' => (string) $request->user()->id,
            'customer_email' => $request->user()->email,
            'product_id' => (string) $product->id,
            'node_id' => (string) ($node_id ?? ''),
            'server_id' => (string) ($server?->id ?? 0),
            'egg_id' => (string) ($egg_id ?? ''),
            'variables' => json_encode($request->input('variables') ?? []),
            'order_type' => $order_type,
            'discount_code' => $request->input('discount_code') ?? null,
            'billing_cycle' => $cycle,
        ];

        $orderMetadata = array_filter([
            'billing_cycle' => $cycle,
            'deployment_fee' => $deploymentFee > 0 ? $deploymentFee : null,
            'discount_code' => $price !== null ? $discountCode : null,
            'subtotal' => $price !== null ? $subtotal : null,
        ], fn ($value) => $value !== null);

        $price ??= $subtotal;
        $name = $cycle === Product::CYCLE_YEARLY ? $product->name . ' (Yearly)' : null;

        // Keep the deployment details on the order so the QRIS payment poller can
        // deploy the server long after the checkout request has finished.
        $orderMetadata['node_id'] = (string) ($node_id ?? '');
        $orderMetadata['egg_id'] = (string) ($egg_id ?? '');
        $orderMetadata['variables'] = json_encode($request->input('variables') ?? []);

        // Paying from the Rcoin wallet skips the payment gateway entirely: the
        // balance is charged and the server is deployed or renewed immediately.
        if ($request->input('payment_method') === 'rcoin') {
            return $this->payWithRcoin($request, $product, $server, $order_type, $price, $deploymentFee, $orderMetadata);
        }

        if (config('modules.billing.gateway') === 'qris') {
            // QRIS has no redirect-back flow: the order is completed by the
            // billing:process-qris poller once the gateway reports it as paid.
            $transaction = $this->qrisPaymentService->create(
                $name ?? $product->name,
                (int) round($price + $deploymentFee),
                'rensth-' . $request->user()->id . '-' . Str::uuid()
            );
            $transactionId = 'qris:' . $transaction->id;
            $url = $transaction->checkoutUrl;
        } else {
            $transaction = $this->paymentService->create($this->stripe, $request->user(), $product, $metadata, $price, $deploymentFee, $name);
            $transactionId = $transaction->id;
            $url = $transaction->url;
        }

        // Keep the payment page URL so a customer who closed the tab can resume
        // the payment from their order history.
        $orderMetadata['checkout_url'] = $url;

        $order = $this->orderService->create(
            $transactionId,
            $request->user(),
            $product,
            Order::STATUS_PENDING,
            $order_type,
            $price,
            $orderMetadata
        );

        if ($server) {
            $order->assignServer($server);
        }

        return $url;
    }

    /**
     * Charge an order to the Rcoin wallet and deploy, renew or upgrade the server
     * right away. Returns the page the customer lands on afterwards.
     */
    private function payWithRcoin(
        CreateStripePaymentRequest $request,
        Product $product,
        ?Server $server,
        string $orderType,
        float $price,
        float $deploymentFee,
        array $orderMetadata
    ): string {
        $user = $request->user();
        $total = round($price + $deploymentFee, 2);

        $this->rcoinService->debit(
            $user,
            $total,
            RcoinTransaction::TYPE_PURCHASE,
            'Pembelian ' . $product->name,
            null,
            ['product_id' => $product->id, 'server_id' => $server?->id]
        );

        $orderMetadata['payment_method'] = 'rcoin';

        $order = $this->orderService->create(
            null,
            $user,
            $product,
            Order::STATUS_PROCESSING,
            $orderType,
            $price,
            $orderMetadata
        );

        if ($server) {
            $order->assignServer($server);
        }

        try {
            $this->fulfillmentService->fulfill($order, $user, [
                'node_id' => (string) ($orderMetadata['node_id'] ?? ''),
                'egg_id' => (string) ($orderMetadata['egg_id'] ?? ''),
                'variables' => $orderMetadata['variables'] ?? '[]',
            ]);
        } catch (\Throwable $exception) {
            // Nothing was delivered, so give the Rcoin back.
            $this->rcoinService->credit(
                $user,
                $total,
                RcoinTransaction::TYPE_REFUND,
                'Refund ' . $product->name,
                'order:' . $order->id
            );

            throw $exception;
        }

        $code = $orderMetadata['discount_code'] ?? null;

        if ($code) {
            DB::transaction(function () use ($code) {
                $discount = DiscountCode::query()->where('code', $code)->lockForUpdate()->first();

                if ($discount && $discount->isValid()) {
                    $discount->use();
                }
            });
        }

        return '/account/billing/orders';
    }

    /**
     * Retrieve the checkout session from Stripe and process the order.
     */
    public function process(ProcessStripePaymentRequest $request): array
    {
        try {
            $transaction = $this->stripe->checkout->sessions->retrieve($request->input('session'));
        } catch (ApiErrorException $ex) {
            throw new DisplayException('Failed to process order: unable to retrieve session');
        }

        if ($transaction->payment_status !== 'paid') {
            throw new DisplayException('Payment not completed.');
        }

        // StripeObject keeps its values in internal properties, so an (array) cast
        // yields mangled keys rather than the metadata itself.
        $metadata = $transaction->metadata?->toArray() ?? [];
        $user = $request->user();

        // Atomically claim the order before doing any deployment work. Only the user who
        // created the checkout session, and therefore owns the order, may process it.
        $order = DB::transaction(function () use ($transaction, $metadata, $user) {
            $order = Order::where('transaction_id', $transaction->id)->lockForUpdate()->first();

            if (!$order || $order->user_id !== $user->id || (string) ($metadata['user_id'] ?? '') !== (string) $user->id) {
                throw new NotFoundHttpException();
            }

            if ($order->status !== Order::STATUS_PENDING) {
                throw new DisplayException('This order has already been processed.');
            }

            $order->setStatus(Order::STATUS_PROCESSING);

            if (!empty($metadata['discount_code'])) {
                $discount_code = DiscountCode::where('code', $metadata['discount_code'])->lockForUpdate()->first();

                if ($discount_code && $discount_code->isValid()) {
                    $discount_code->use();
                }
            }

            return $order;
        });

        // Bind the completed payment to the order.
        $expected = (int) round($order->total * 100);
        $currency = strtolower((string) config('modules.billing.currency.code'));

        if (strtolower((string) ($transaction->currency ?? '')) !== $currency
            || (int) ($transaction->amount_total ?? 0) < $expected) {
            // Release the claim rather than failing the order outright.
            $order->setStatus(Order::STATUS_PENDING);

            throw new DisplayException('Payment amount or currency does not match the order.');
        }

        // The order is the source of truth for what was bought and which server it applies to.
        $server = $this->fulfillmentService->fulfill($order, $user, $metadata);

        return $this->transform($server, ServerTransformer::class);
    }

    /**
     * Validate the discount code submitted via the customer before checkout.
     */
    public function validateDiscount(ValidateDiscountCodeRequest $request): array
    {
        $discount_code = DiscountCode::where('code', $request->input('discount_code'))->first();

        if (!$discount_code || !$discount_code->isValid()) {
            throw new DisplayException('The discount code provided is not valid.');
        }

        return $this->transform($discount_code, DiscountCodeTransformer::class);
    }

    /**
     * Validate the egg a customer selected for a product whose category doesn't pin one.
     * Categories with a fixed egg ignore any submitted selection. Returns the egg id to
     * carry through the checkout, or null when the category already has a fixed egg.
     */
    private function resolveEggSelection(Product $product, mixed $submittedEggId): ?int
    {
        if ($product->category->egg_id) {
            return null;
        }

        if (!$submittedEggId) {
            throw new DisplayException('An egg must be selected to deploy this product.');
        }

        $egg = Egg::findOrFail($submittedEggId);

        if ((int) $egg->nest_id !== (int) $product->category->nest_id) {
            throw new DisplayException('The selected egg does not belong to this product\'s nest.');
        }

        return $egg->id;
    }
}
