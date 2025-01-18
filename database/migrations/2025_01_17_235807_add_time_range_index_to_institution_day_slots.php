<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('institution_day_slots', function (Blueprint $table) {
            $table->index(['institution_working_day_id', 'start_time', 'end_time'], 'idx_slot_time_range');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('institution_day_slots', function (Blueprint $table) {
            $table->dropIndex('idx_slot_time_range');
        });
    }
};
