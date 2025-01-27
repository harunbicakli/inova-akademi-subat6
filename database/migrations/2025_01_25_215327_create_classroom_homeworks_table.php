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
        Schema::create('classroom_homeworks', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('classroom_id');
            $table->unsignedBigInteger('lesson_id');
            $table->unsignedBigInteger('created_by');
            $table->string('title');
            $table->text('content');
            $table->dateTime('due_date');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('classroom_id', 'fk_classroom_homeworks_classroom')
                ->references('id')
                ->on('institution_classrooms')
                ->cascadeOnDelete();

            $table->foreign('lesson_id', 'fk_classroom_homeworks_lesson')
                ->references('id')
                ->on('lessons')
                ->cascadeOnDelete();

            $table->foreign('created_by', 'fk_classroom_homeworks_user')
                ->references('id')
                ->on('users')
                ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classroom_homeworks');
    }
};
