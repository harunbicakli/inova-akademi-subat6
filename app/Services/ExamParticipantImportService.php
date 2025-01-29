<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Facades\Excel;
use App\Models\Student;

class ExamParticipantImportService
{
    private $exam;
    private $lessons;
    private $errors;

    public function __construct($exam)
    {
        $this->exam = $exam;
        $this->lessons = $exam->examSchema->details->pluck('lesson');
        $this->errors = collect();
    }

    public function processExcelFile(UploadedFile $file): array
    {
        $sheets = Excel::toArray((object) [], $file);
        
        if (empty($sheets) || empty($sheets[0])) {
            return [
                'success' => false,
                'message' => 'Excel dosyası boş.'
            ];
        }

        $sheet = $sheets[0];
        $validatedRecords = collect();
        $unvalidatedRecords = collect();
        
        // Başlıkları al
        $headers = $sheet[0];
        $subHeaders = $sheet[1];

        // Ders indekslerini bul
        $lessonIndexes = [];
        foreach ($this->lessons as $lesson) {
            foreach ($headers as $index => $header) {
                if ($header === $lesson->name) {
                    $lessonIndexes[$lesson->id] = $index;
                    break;
                }
            }
        }

        // Öğrenci ID ve Adı indekslerini bul
        $studentIdIndex = array_search('Öğrenci ID', $subHeaders);
        $studentNameIndex = array_search('Öğrenci Adı', $subHeaders);

        // Verileri işle (3. satırdan itibaren)
        for ($i = 2; $i < count($sheet); $i++) {
            $row = $sheet[$i];
            
            // Boş satırı atla
            if ($this->isEmptyRow($row)) continue;

            $studentId = $this->parseNumber($row[$studentIdIndex]);
            
            // Öğrenci ID boş ise unvalidated'a ekle
            if (empty($studentId)) {
                $unvalidatedRecords->push([
                    'student_id' => null,
                    'student_name' => $row[$studentNameIndex],
                    'row_number' => $i + 1,
                    'reason' => 'Öğrenci ID boş'
                ]);
                continue;
            }

            // Öğrenciyi kontrol et
            $student = Student::where('id', $studentId)
                ->where('institution_id', $this->exam->institution_id)
                ->where('is_active', true)
                ->first();

            $studentData = [
                'student_id' => $studentId,
                'student_name' => $row[$studentNameIndex],
                'answers' => [],
                'row_number' => $i + 1
            ];

            // Her ders için doğru/yanlış sayılarını al
            foreach ($lessonIndexes as $lessonId => $index) {
                $lesson = $this->lessons->firstWhere('id', $lessonId);
                $lessonDetail = $this->exam->examSchema->details->where('lesson_id', $lessonId)->first();

                $correct = $this->parseNumber($row[$index]);
                $wrong = $this->parseNumber($row[$index + 1]);
                $total = $correct + $wrong;

                $studentData['answers'][] = [
                    'lesson_id' => $lessonId,
                    'lesson_name' => $lesson->name,
                    'correct_count' => $correct,
                    'wrong_count' => $wrong,
                    'empty_count' => $lessonDetail->question_count - $total,
                    'total_questions' => $lessonDetail->question_count
                ];
            }

            // Öğrenci kurumda kayıtlı değilse veya aktif değilse unvalidated'a ekle
            if (!$student) {
                $studentData['reason'] = 'Öğrenci kurumda kayıtlı değil veya aktif değil';
                $unvalidatedRecords->push($studentData);
            } else {
                $validatedRecords->push($studentData);
            }
        }

        return [
            'success' => true,
            'validated_records' => $validatedRecords,
            'unvalidated_records' => $unvalidatedRecords,
            'message' => 'Excel dosyası başarıyla işlendi.'
        ];
    }

    private function isEmptyRow($row): bool
    {
        return empty(array_filter($row, function ($value) {
            return $value !== null && $value !== '';
        }));
    }

    private function parseNumber($value): int
    {
        if (empty($value)) return 0;
        return is_numeric($value) ? (int)$value : 0;
    }
} 