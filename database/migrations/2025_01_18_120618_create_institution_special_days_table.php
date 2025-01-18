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
        Schema::create('institution_special_days', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('date');
            $table->boolean('is_holiday')->default(false);
            $table->boolean('is_active')->default(true);
            $table->string('source')->default('manual'); // manual, google_calendar
            $table->string('google_calendar_event_id')->nullable()->unique();
            $table->json('metadata')->nullable(); // Ek bilgiler için (örn: Google Calendar event detayları)
            $table->timestamps();
            
            // Aynı kurumda aynı tarihte birden fazla özel gün olmaması için
            $table->unique(['institution_id', 'date'], 'inst_special_day_date_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institution_special_days');
    }
};
