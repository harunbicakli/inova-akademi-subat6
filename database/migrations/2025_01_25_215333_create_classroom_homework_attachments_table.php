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
        Schema::create('classroom_homework_attachments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('classroom_homework_id');
            $table->enum('type', ['file', 'image', 'link']);
            $table->string('title');
            $table->string('path');
            $table->string('mime_type')->nullable();
            $table->bigInteger('size')->nullable();
            $table->timestamps();

            $table->foreign('classroom_homework_id', 'fk_homework_attachments_homework')
                ->references('id')
                ->on('classroom_homeworks')
                ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classroom_homework_attachments');
    }
};
