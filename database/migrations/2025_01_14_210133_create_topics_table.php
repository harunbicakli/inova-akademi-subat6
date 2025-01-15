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
        Schema::create('topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('code')->nullable();
            $table->integer('order')->default(0);
            $table->integer('grade'); // Hangi sınıf için olduğu
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            // Aynı ders ve sınıf içinde sıralama unique olmalı
            $table->unique(['lesson_id', 'grade', 'order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('topics');
    }
};
