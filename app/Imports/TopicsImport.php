<?php

namespace App\Imports;

use App\Models\Topic;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Concerns\SkipsEmptyRows;
use Maatwebsite\Excel\Concerns\WithCustomCsvSettings;
use Illuminate\Support\Str;

class TopicsImport implements ToCollection, WithValidation, SkipsEmptyRows, WithCustomCsvSettings
{
    private $possibleHeaders = [
        'topic' => ['konu', 'konu adi', 'konu adı', 'KONU', 'KONU ADI'],
        'lesson' => ['ders', 'ders adi', 'ders adı', 'DERS', 'DERS ADI'],
        'code' => ['kod', 'konu kodu', 'KONU KODU', 'KOD'],
        'grade' => ['sinif', 'sınıf', 'SINIF', 'grade']
    ];

    private $headerMap = [];
    private $data = [];

    /**
     * Excel dosyasından verileri collection'a dönüştürür
     */
    public function collection(Collection $rows)
    {
        // İlk satırı (başlıkları) analiz et
        $firstRow = $rows->first();
        if (!$firstRow) return;

        // Başlıkları eşleştir
        foreach ($firstRow as $header => $value) {
            $normalizedHeader = Str::lower(trim($value));
            
            foreach ($this->possibleHeaders as $field => $possibilities) {
                if (in_array($normalizedHeader, $possibilities)) {
                    $this->headerMap[$field] = $header;
                    break;
                }
            }
        }

        // Konu adı sütunu zorunlu
        if (!isset($this->headerMap['topic'])) {
            throw new \Exception('Konu adı sütunu bulunamadı.');
        }

        // Verileri topla
        foreach ($rows as $index => $row) {
            if ($index === 0) continue; // Başlık satırını atla

            $topicName = $row[$this->headerMap['topic']] ?? null;
            if (!$topicName || !is_string($topicName)) continue;

            $item = [
                'topic' => trim($topicName)
            ];

            // Opsiyonel: Ders Adı
            if (isset($this->headerMap['lesson'])) {
                $lessonName = $row[$this->headerMap['lesson']] ?? null;
                if ($lessonName && is_string($lessonName)) {
                    $item['lesson'] = trim($lessonName);
                }
            }

            // Opsiyonel: Konu Kodu
            if (isset($this->headerMap['code'])) {
                $code = $row[$this->headerMap['code']] ?? null;
                if ($code && (is_string($code) || is_numeric($code))) {
                    $item['code'] = trim((string)$code);
                }
            }

            // Opsiyonel: Sınıf
            if (isset($this->headerMap['grade'])) {
                $grade = $row[$this->headerMap['grade']] ?? null;
                if ($grade) {
                    // String içindeki ilk sayıyı bul
                    if (preg_match('/(\d+)/', (string)$grade, $matches)) {
                        $grade = (int) $matches[1];
                        if ($grade >= 9 && $grade <= 12) {
                            $item['grade'] = $grade;
                        }
                    }
                }
            }

            $this->data[] = $item;
        }

        if (empty($this->data)) {
            throw new \Exception('Excel dosyasında geçerli veri bulunamadı.');
        }
    }

    /**
     * Excel verilerini al
     */
    public function getData(): array
    {
        return $this->data;
    }

    /**
     * Başlık eşleştirmelerini al
     */
    public function getHeaderMap(): array
    {
        return $this->headerMap;
    }

    /**
     * Validation kuralları
     */
    public function rules(): array
    {
        return [];
    }

    /**
     * CSV ayarları
     */
    public function getCsvSettings(): array
    {
        return [
            'delimiter' => ';',
            'enclosure' => '"',
            'input_encoding' => 'UTF-8'
        ];
    }
} 