<?php

namespace Everest\Models\Billing;

use Everest\Models\User;
use Everest\Models\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A QRIS top-up invoice for a customer's Rcoin balance. The order is credited
 * once the payment poller sees the invoice as paid.
 *
 * @property int $id
 * @property int $user_id
 * @property float $amount
 * @property string|null $transaction_id
 * @property string $status
 * @property string|null $checkout_url
 * @property \Carbon\Carbon|null $expires_at
 * @property \Carbon\Carbon|null $paid_at
 * @property array|null $metadata
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property User $user
 */
class RcoinTopup extends Model
{
    public const RESOURCE_NAME = 'rcoin_topup';

    public const STATUS_PENDING = 'pending';
    public const STATUS_PAID = 'paid';
    public const STATUS_EXPIRED = 'expired';

    protected $table = 'rcoin_topups';

    protected $fillable = [
        'user_id', 'amount', 'transaction_id', 'status', 'checkout_url', 'expires_at', 'paid_at', 'metadata',
    ];

    protected $casts = [
        'user_id' => 'int',
        'amount' => 'float',
        'expires_at' => 'datetime',
        'paid_at' => 'datetime',
        'metadata' => 'array',
    ];

    public static array $validationRules = [
        'user_id' => 'required|exists:users,id',
        'amount' => 'required|numeric|min:1',
        'transaction_id' => 'nullable|string',
        'status' => 'required|in:pending,paid,expired',
        'checkout_url' => 'nullable|string',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
