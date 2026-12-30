<?php

namespace Everest\Models\Billing;

use Everest\Models\User;
use Everest\Models\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One movement of a customer's Rcoin balance: a top-up, a purchase, or an
 * hourly server charge. Positive amounts credit the wallet, negative debit it.
 *
 * @property int $id
 * @property int $user_id
 * @property float $amount
 * @property float $balance
 * @property string $type
 * @property string $description
 * @property string|null $reference
 * @property array|null $metadata
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property User $user
 */
class RcoinTransaction extends Model
{
    public const RESOURCE_NAME = 'rcoin_transaction';

    public const TYPE_TOPUP = 'topup';
    public const TYPE_PURCHASE = 'purchase';
    public const TYPE_RENEWAL = 'renewal';
    public const TYPE_HOURLY = 'hourly';
    public const TYPE_REFUND = 'refund';
    public const TYPE_ADMIN = 'admin';

    protected $table = 'rcoin_transactions';

    protected $fillable = [
        'user_id', 'amount', 'balance', 'type', 'description', 'reference', 'metadata',
    ];

    protected $casts = [
        'user_id' => 'int',
        'amount' => 'float',
        'balance' => 'float',
        'metadata' => 'array',
    ];

    public static array $validationRules = [
        'user_id' => 'required|exists:users,id',
        'amount' => 'required|numeric',
        'balance' => 'required|numeric',
        'type' => 'required|string|max:32',
        'description' => 'required|string',
        'reference' => 'nullable|string',
        'metadata' => 'nullable|array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
