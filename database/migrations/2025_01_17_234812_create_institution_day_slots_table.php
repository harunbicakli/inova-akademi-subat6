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
        Schema::create('institution_day_slots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_working_day_id')->constrained('institution_working_days')->cascadeOnDelete();
            $table->time('start_time'); // Slot başlangıç saati
            $table->time('end_time'); // Slot bitiş saati
            $table->enum('type', ['lesson', 'break']); // Ders mi teneffüs mü?
            $table->string('name')->nullable(); // Örn: "1. Ders" veya "Öğle Arası"
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['institution_working_day_id', 'start_time', 'end_time'], 'idx_slot_time_range');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_day_slots');
    }
};
