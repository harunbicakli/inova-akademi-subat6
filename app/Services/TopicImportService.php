<?php

namespace App\Services;

use App\Models\Topic;
use App\Models\Lesson;
use App\DTOs\TopicImportData;
use App\Imports\TopicsImport;
use Illuminate\Http\UploadedFile;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Support\Collection;

class TopicImportService
{
    /**
     * Excel dosyasını analiz eder ve sonuçları döndürür
     */
    public function analyze(UploadedFile $file): TopicImportData
    {
        $import = new TopicsImport();
        Excel::import($import, $file);

        $data = $import->getData();
        $headerMap = $import->getHeaderMap();

        // Başlık eşleştirmelerini kontrol et
        if (isset($headerMap['code'])) {
            foreach ($data as &$row) {
                $row['code'] = $row['code'] ?? null;
            }
        }

        $importData = new TopicImportData([
            'rows' => $data,
            'headerMap' => $headerMap,
            'hasLessonColumn' => isset($headerMap['lesson']),
            'hasGradeColumn' => isset($headerMap['grade']),
            'totalRows' => count($data)
        ]);

        // Ders adlarını topla
        if ($importData->hasLessonColumn) {
            $importData->uniqueLessonNames = collect($data)
                ->pluck('lesson')
                ->filter()
                ->unique()
                ->values()
                ->all();
        }

        // Sınıfları topla
        if ($importData->hasGradeColumn) {
            $importData->uniqueGrades = collect($data)
                ->pluck('grade')
                ->filter()
                ->unique()
                ->sort()
                ->values()
                ->all();
        }

        // Validasyon
        $this->validateData($importData);

        return $importData;
    }

    /**
     * Excel verilerini sisteme import eder
     */
    public function import(array $rows, array $lessonMappings = [], ?int $defaultGrade = null): void
    {
        foreach ($rows as $row) {
            // Ders ID'sini belirle
            $lessonId = null;
            if (isset($row['lesson'])) {
                $lessonId = $lessonMappings[$row['lesson']] ?? null;
            }
            if (!$lessonId) {
                $lessonId = $lessonMappings['default'] ?? null;
            }

            // Sınıfı belirle
            $grade = $row['grade'] ?? $defaultGrade;

            // Konuyu oluştur
            if ($lessonId && $grade) {
                Topic::create([
                    'lesson_id' => $lessonId,
                    'name' => $row['topic'],
                    'code' => $row['code'] ?? null,
                    'grade' => $grade,
                    'is_active' => true
                ]);
            }
        }
    }

    /**
     * Ders adlarını gruplar ve mevcut derslerle eşleştirir
     */
    private function groupLessonsByName(array $lessonNames): array
    {
        $groups = [];
        $existingLessons = Lesson::select('id', 'name')->get();

        foreach ($lessonNames as $name) {
            $similarLessons = $existingLessons->filter(function ($lesson) use ($name) {
                return similar_text(
                    strtolower($lesson->name), 
                    strtolower($name)
                ) > 80; // %80 benzerlik
            });

            $groups[$name] = $similarLessons->pluck('name', 'id')->all();
        }

        return $groups;
    }

    /**
     * Verileri validate eder
     */
    private function validateData(TopicImportData $data): void
    {
        if (empty($data->rows)) {
            $data->addError('Excel dosyası boş veya okunamadı.');
            return;
        }

        if (!isset($data->headerMap['topic'])) {
            $data->addError('Konu adı sütunu bulunamadı.');
            return;
        }

        // Sınıf değerlerini kontrol et
        if ($data->hasGradeColumn) {
            $invalidGrades = collect($data->uniqueGrades)
                ->filter(fn($grade) => $grade < 9 || $grade > 12)
                ->all();

            if (!empty($invalidGrades)) {
                $data->addError('Geçersiz sınıf değerleri bulundu: ' . implode(', ', $invalidGrades));
            }
        }
    }
} 