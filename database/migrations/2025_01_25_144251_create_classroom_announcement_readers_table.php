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
        Schema::create('classroom_announcement_readers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('classroom_announcement_id')
                ->constrained('classroom_announcements')
                ->cascadeOnDelete()
                ->name('ca_readers_announcement_id_foreign');
            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnDelete()
                ->name('ca_readers_student_id_foreign');
            $table->timestamp('read_at');
            $table->timestamps();

            // Bir öğrenci bir duyuruyu bir kez okuyabilir
            $table->unique(['classroom_announcement_id', 'student_id'], 'ca_readers_announcement_student_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classroom_announcement_readers');
    }
};
