<?php

namespace Everest\Http\Controllers\Api\Client\Billing;

use Illuminate\Http\Request;
use Everest\Facades\Activity;
use Everest\Models\Billing\Order;
use Spatie\QueryBuilder\QueryBuilder;
use Illuminate\Support\Facades\Storage;
use Everest\Exceptions\DisplayException;
use Everest\Transformers\Api\Client\OrderTransformer;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Everest\Http\Controllers\Api\Client\ClientApiController;
use Everest\Exceptions\Http\QueryValueOutOfRangeHttpException;

class OrderController extends ClientApiController
{
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Get all orders.
     */
    public function index(Request $request): array
    {
        $perPage = (int) $request->query('per_page', '20');
        if ($perPage < 1 || $perPage > 100) {
            throw new QueryValueOutOfRangeHttpException('per_page', 1, 100);
        }

        $orders = QueryBuilder::for(Order::query())
            ->with(['server', 'invoice'])
            ->allowedIncludes(...['server', 'invoice'])
            ->where('user_id', $request->user()->id)
            ->allowedFilters(...['id', 'name', 'server_id'])
            ->allowedSorts(...['id', 'name', 'total', 'type', 'created_at', 'threat_index'])
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return $this->transform($orders, OrderTransformer::class);
    }

    /**
     * Return the data regarding a specific order.
     */
    public function view(Request $request, Order $order): array
    {
        if ($order->user_id !== $request->user()->id) {
            throw new DisplayException('You are not authorised to access this resource.');
        }

        return $this->transform($order, OrderTransformer::class);
    }

    /**
     * Cancel an order that has not been paid yet.
     *
     * The payment gateway is not called here: an unpaid invoice simply stops
     * being polled once the order is no longer pending, so a customer who pays
     * it afterwards is never deployed twice.
     */
    public function cancel(Request $request, Order $order)
    {
        if ($order->user_id !== $request->user()->id) {
            throw new DisplayException('You are not authorised to access this resource.');
        }

        if ($order->status !== Order::STATUS_PENDING) {
            throw new DisplayException('Only orders that are still awaiting payment can be cancelled.');
        }

        $order->setStatus(Order::STATUS_EXPIRED);

        Activity::event('user:billing:order.cancel')
            ->subject($order)
            ->property('order', $order->id)
            ->log();

        return $this->returnNoContent();
    }

    /**
     * Download the generated PDF invoice for this order.
     */
    public function invoice(Request $request, Order $order): StreamedResponse
    {
        if ($order->user_id !== $request->user()->id) {
            throw new DisplayException('You are not authorised to access this resource.');
        }

        $invoice = $order->invoice;
        if (!$invoice) {
            throw new DisplayException('This order does not have an invoice yet — it may still be generating.');
        }

        Activity::event('user:billing:order.invoice-download')
            ->subject($order)
            ->property('order', $order->id)
            ->log();

        return Storage::disk($invoice->disk)->download($invoice->path, "{$invoice->number}.pdf");
    }
}
