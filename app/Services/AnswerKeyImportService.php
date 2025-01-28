<?php

namespace App\Services;

use App\Models\Topic;
use App\Models\Exams\ExamSchema;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Facades\Excel;

class AnswerKeyImportService
{
    private array $possibleHeaders = [
        'ders' => ['ders', 'ders adi', 'ders adı', 'DERS', 'DERS ADI'],
        'soru_no' => ['soru no', 'soru', 'soru numarası', 'numara', 'SORU NO'],
        'cevap' => ['cevap', 'dogru cevap', 'doğru cevap', 'CEVAP'],
        'konu_kodu' => ['kod', 'konu kodu', 'KONU KODU', 'KOD']
    ];

    public function processExcelFile($file, ExamSchema $schema): array
    {
        $sheets = Excel::toArray((object) [], $file);
        
        $importedData = collect();
        $bookTypes = collect();
        $errors = collect();
        
        foreach ($sheets as $sheetIndex => $sheet) {
            $this->processSheet(
                $sheet, 
                $sheetIndex, 
                $schema, 
                $importedData, 
                $bookTypes, 
                $errors
            );
        }

        return [
            'importedData' => $importedData->groupBy(['book_number', 'lesson_name']),
            'bookTypes' => $bookTypes->sort()->values(),
            'errors' => $errors
        ];
    }

    private function processSheet(
        array $sheet, 
        int $sheetIndex, 
        ExamSchema $schema, 
        Collection &$importedData, 
        Collection &$bookTypes, 
        Collection &$errors
    ): void {
        if (empty($sheet) || count($sheet) < 2) {
            $errors->push("Sayfa " . ($sheetIndex + 1) . " boş veya geçersiz.");
            return;
        }

        $headerIndexes = $this->mapHeaders($sheet[0], $errors, $sheetIndex);
        if (empty($headerIndexes)) return;

        $bookType = $this->getBookType($sheetIndex, $errors);
        if (!$bookType) return;
        
        $bookTypes->push($bookType);

        foreach (array_slice($sheet, 1) as $rowIndex => $row) {
            $this->processRow(
                $row,
                $rowIndex,
                $headerIndexes,
                $bookType,
                $schema,
                $importedData,
                $errors
            );
        }
    }

    private function mapHeaders(array $headers, Collection &$errors, int $sheetIndex): array
    {
        $headerIndexes = [];
        $normalizedHeaders = array_map(fn($header) => mb_strtolower(trim($header), 'UTF-8'), $headers);

        foreach ($normalizedHeaders as $index => $header) {
            foreach ($this->possibleHeaders as $key => $possibilities) {
                $normalizedPossibilities = array_map(
                    fn($p) => mb_strtolower(trim($p), 'UTF-8'), 
                    $possibilities
                );
                
                if (in_array($header, $normalizedPossibilities)) {
                    $headerIndexes[$key] = $index;
                    break;
                }
            }
        }

        $requiredHeaders = ['ders', 'soru_no', 'cevap'];
        $missingHeaders = array_diff($requiredHeaders, array_keys($headerIndexes));
        
        if (!empty($missingHeaders)) {
            $errors->push("Sayfa " . ($sheetIndex + 1) . ": Gerekli sütunlar eksik: " . implode(', ', array_map(
                fn($header) => implode(' veya ', $this->possibleHeaders[$header]), 
                $missingHeaders
            )));
            return [];
        }

        return $headerIndexes;
    }

    private function getBookType(int $sheetIndex, Collection &$errors): ?string
    {
        if ($sheetIndex >= 5) {
            $errors->push("En fazla 5 kitapçık türü (A,B,C,D,E) desteklenmektedir.");
            return null;
        }

        return chr(65 + $sheetIndex); // 65 = ASCII 'A'
    }

    private function processRow(
        array $row,
        int $rowIndex,
        array $headerIndexes,
        string $bookType,
        ExamSchema $schema,
        Collection &$importedData,
        Collection &$errors
    ): void {
        if (empty(array_filter($row))) return;

        $lessonName = trim($row[$headerIndexes['ders']] ?? '');
        $questionNumber = intval($row[$headerIndexes['soru_no']] ?? 0);
        $answer = mb_strtoupper(trim($row[$headerIndexes['cevap']] ?? ''));
        $topicCode = isset($headerIndexes['konu_kodu']) ? trim($row[$headerIndexes['konu_kodu']] ?? '') : null;

        // Temel validasyonlar
        if (!$this->validateBasicData(
            $lessonName, 
            $questionNumber, 
            $answer, 
            $bookType, 
            $rowIndex, 
            $errors
        )) return;

        // Dersi kontrol et
        $lessonDetail = $schema->details->first(function ($detail) use ($lessonName) {
            return mb_strtolower($detail->lesson->name, 'UTF-8') === mb_strtolower($lessonName, 'UTF-8');
        });

        if (!$lessonDetail) {
            $errors->push("Sayfa {$bookType}, Satır " . ($rowIndex + 2) . ": Ders bulunamadı: {$lessonName}");
            return;
        }

        // Soru numarası kontrolü
        if ($questionNumber > $lessonDetail->question_count) {
            $errors->push("Sayfa {$bookType}, Satır " . ($rowIndex + 2) . 
                ": Soru numarası ({$questionNumber}), dersin maksimum soru sayısından ({$lessonDetail->question_count}) büyük olamaz.");
            return;
        }

        // Konu kontrolü ve verisi
        $topicData = $this->getTopicData($topicCode, $lessonDetail->lesson_id, $bookType, $rowIndex, $errors);

        $importedData->push([
            'lesson_id' => $lessonDetail->lesson_id,
            'lesson_name' => $lessonDetail->lesson->name,
            'question_number' => $questionNumber,
            'book_number' => $bookType,
            'answer' => $answer,
            'topic_data' => $topicData,
            'row_number' => $rowIndex + 2
        ]);
    }

    private function validateBasicData(
        string $lessonName,
        int $questionNumber,
        string $answer,
        string $bookType,
        int $rowIndex,
        Collection &$errors
    ): bool {
        if (empty($lessonName)) {
            $errors->push("Sayfa {$bookType}, Satır " . ($rowIndex + 2) . ": Ders adı boş olamaz.");
            return false;
        }

        if ($questionNumber < 1) {
            $errors->push("Sayfa {$bookType}, Satır " . ($rowIndex + 2) . ": Geçersiz soru numarası.");
            return false;
        }

        if (!empty($answer) && !in_array($answer, ['A', 'B', 'C', 'D', 'E'])) {
            $errors->push("Sayfa {$bookType}, Satır " . ($rowIndex + 2) . ": Geçersiz cevap: {$answer}");
            return false;
        }

        return true;
    }

    private function getTopicData(
        ?string $topicCode,
        int $lessonId,
        string $bookType,
        int $rowIndex,
        Collection &$errors
    ): ?array {
        if (empty($topicCode)) return null;

        $topic = Topic::where('code', $topicCode)
            ->where('lesson_id', $lessonId)
            ->first();
            
        if (!$topic) {
            $errors->push("Sayfa {$bookType}, Satır " . ($rowIndex + 2) . 
                ": Konu kodu ({$topicCode}) bu ders için sistemde bulunamadı.");
            return null;
        }
        
        return [
            'id' => $topic->id,
            'name' => $topic->name,
            'code' => $topic->code,
            'grade' => $topic->grade,
            'lesson_id' => $topic->lesson_id
        ];
    }

    public function validateImportedData(Collection $importedData, Collection $bookTypes): Collection
    {
        $errors = collect();

        foreach ($bookTypes as $bookType) {
            $bookAnswers = $importedData->where('book_number', $bookType);
            foreach ($bookAnswers->groupBy('lesson_name') as $lessonName => $lessonAnswers) {
                $questionNumbers = $lessonAnswers->pluck('question_number');
                $duplicates = $questionNumbers->duplicates();
                if ($duplicates->isNotEmpty()) {
                    $errors->push("Kitapçık {$bookType}, {$lessonName} dersi için tekrar eden soru numaraları: " . 
                        $duplicates->implode(', '));
                }
            }
        }

        return $errors;
    }
} 