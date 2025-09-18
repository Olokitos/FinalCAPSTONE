<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Purchase extends Model
{
    protected $fillable = [
        'buyer_id',
        'seller_id',
        'item_id',
        'price',
        'status',
        'notes',
        'purchased_at'
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'purchased_at' => 'datetime'
    ];

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(WardrobeItem::class, 'item_id');
    }
}
