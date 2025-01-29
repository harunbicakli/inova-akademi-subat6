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
        Schema::create('batch_exams', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->foreignId('answer_key_id')->constrained('answer_keys')->restrictOnDelete();
            $table->foreignId('exam_schema_id')->constrained('exam_schemas')->restrictOnDelete();
            $table->dateTime('exam_date')->nullable();
            $table->json('exam_preview')->nullable()->comment('Sınav genel bilgileri (ortalama net, katılımcı sayısı vb.)');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('batch_exams');
    }
};
