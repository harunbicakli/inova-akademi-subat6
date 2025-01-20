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
        Schema::create('institution_classroom_curriculums', function (Blueprint $table) {
            $table->id();
            $table->foreignId('schedule_id')->constrained('institution_classroom_schedules')->cascadeOnDelete();
            $table->integer('week_number');
            $table->timestamps();

            $table->unique(['schedule_id', 'week_number'], 'unique_schedule_week');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_classroom_curriculums');
    }
}; 