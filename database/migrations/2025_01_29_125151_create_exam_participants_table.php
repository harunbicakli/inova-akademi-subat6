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
        Schema::create('exam_participants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            // Genel sonuç bilgileri
            $table->decimal('net', 8, 2)->default(0);
            $table->integer('correct_answers')->default(0);
            $table->integer('wrong_answers')->default(0);
            $table->integer('empty_answers')->default(0);
            // Sıralama bilgileri
            $table->json('rankings')->nullable()->comment('Sıralama bilgileri (sınıf, okul, genel)');
            $table->integer('general_rank')->nullable()->index();
            $table->integer('school_rank')->nullable()->index();
            $table->integer('class_rank')->nullable()->index();
            $table->timestamps();

            $table->unique(['exam_id', 'student_id']);
            // Net ve sıralama kolonları için indeksler
            $table->index(['exam_id', 'net']);
            $table->index(['exam_id', 'general_rank']);
            $table->index(['exam_id', 'school_rank']);
            $table->index(['exam_id', 'class_rank']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exam_participants');
    }
};
