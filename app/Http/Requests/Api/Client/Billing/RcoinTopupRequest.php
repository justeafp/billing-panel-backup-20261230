<?php

namespace Everest\Http\Requests\Api\Client\Billing;

use Everest\Http\Requests\Api\Client\ClientApiRequest;

class RcoinTopupRequest extends ClientApiRequest
{
    public function rules(): array
    {
        return [
            'amount' => 'required|numeric|min:1000|max:9999900',
        ];
    }
}
