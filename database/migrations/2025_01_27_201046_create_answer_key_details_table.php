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
        Schema::create('answer_key_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('answer_key_id')->constrained('answer_keys')->cascadeOnDelete();
            $table->foreignId('lesson_id')->constrained('lessons')->cascadeOnDelete();
            $table->foreignId('topic_id')->nullable()->constrained('topics')->nullOnDelete();
            $table->unsignedSmallInteger('question_number');
            $table->char('book_number', 1)->default('A');
            $table->char('answer', 1);
            $table->timestamps();

            // Composite unique index with a specific name to avoid length issues
            $table->unique(
                ['answer_key_id', 'question_number', 'book_number','lesson_id'],
                'ak_question_book_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('answer_key_details');
    }
};
