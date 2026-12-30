<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->decimal('rcoin_balance', 14, 4)->default(0)->after('root_admin');
        });

        Schema::create('rcoin_transactions', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('user_id')->index();
            $table->decimal('amount', 14, 4);
            $table->decimal('balance', 14, 4);
            $table->string('type', 32);
            $table->string('description');
            $table->string('reference')->nullable()->index();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });

        Schema::create('rcoin_topups', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('user_id')->index();
            $table->decimal('amount', 14, 4);
            $table->string('transaction_id')->nullable()->index();
            $table->string('status', 24)->default('pending');
            $table->text('checkout_url')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rcoin_topups');
        Schema::dropIfExists('rcoin_transactions');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('rcoin_balance');
        });
    }
};
