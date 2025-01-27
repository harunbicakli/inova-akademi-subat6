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
        Schema::create('optical_paper_areas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('optical_paper_id')->constrained('optical_papers')->cascadeOnDelete();
            $table->foreignId('lesson_id')->nullable()->constrained('lessons')->nullOnDelete();
            
            // Koordinat bilgileri (FMT'deki y_baslangic, y_bitis, x_baslangic, x_bitis)
            $table->integer('y_start');
            $table->integer('y_end');
            $table->integer('x_start');
            $table->integer('x_end');
            
            // Hesaplanan boyutlar
            $table->integer('x_length'); // x_bitis - x_baslangic + 1
            $table->integer('y_length'); // y_bitis - y_baslangic + 1
            $table->integer('total_length'); // level'a göre hesaplanır
            
            // FMT özellikleri
            $table->string('level'); // D: Dikey, Y: Yatay
            $table->string('position'); // K: Konum gibi
            $table->string('allowed_chars'); // İzin verilen karakterler (0123456789, ABCDE gibi)
            $table->string('format'); // X2 gibi
            $table->string('name'); // alan_adi (tc_no, kitapcik, ders gibi)
            
            // Sıralama
            $table->integer('order')->default(0);
            
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('optical_paper_areas');
    }
};
