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
        Schema::create('exams', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->foreignId('exam_schema_id')->constrained()->restrictOnDelete();
            $table->foreignId('answer_key_id')->constrained('answer_keys')->restrictOnDelete();
            $table->foreignId('batch_exam_id')->nullable()->constrained()->nullOnDelete();
            $table->enum('type', ['system', 'institution', 'individual']);
            $table->foreignId('institution_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('student_id')->nullable()->constrained()->nullOnDelete();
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
        Schema::dropIfExists('exams');
    }
};
