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
        Schema::create('institution_working_days', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_id')->constrained('institutions')->cascadeOnDelete();
            $table->tinyInteger('day_of_week'); // 1: Pazartesi, 7: Pazar
            $table->time('start_time'); // Günün başlangıç saati
            $table->time('end_time'); // Günün bitiş saati
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            // Aynı kurum için aynı gün tekrar edilemesin
            $table->unique(['institution_id', 'day_of_week']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_working_days');
    }
};
