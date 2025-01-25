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
        Schema::create('classroom_announcement_attachments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('classroom_announcement_id');
            $table->enum('type', ['file', 'image', 'link']);
            $table->string('title');
            $table->string('path');
            $table->string('mime_type')->nullable();
            $table->bigInteger('size')->nullable();
            $table->timestamps();

            $table->foreign('classroom_announcement_id', 'fk_announcement_attachments')
                ->references('id')
                ->on('classroom_announcements')
                ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classroom_announcement_attachments');
    }
};
