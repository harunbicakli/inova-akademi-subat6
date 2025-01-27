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
        Schema::create('classroom_homework_answers', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('classroom_homework_id');
            $table->unsignedBigInteger('student_id');
            $table->text('content');
            $table->timestamp('submitted_at');
            $table->decimal('point', 5, 2)->nullable();
            $table->text('feedback')->nullable();
            $table->timestamps();

            $table->foreign('classroom_homework_id', 'fk_homework_answers_homework')
                ->references('id')
                ->on('classroom_homeworks')
                ->cascadeOnDelete();

            $table->foreign('student_id', 'fk_homework_answers_student')
                ->references('id')
                ->on('students')
                ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classroom_homework_answers');
    }
};
