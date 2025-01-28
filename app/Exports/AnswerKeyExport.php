<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;

class AnswerKeyExport implements WithMultipleSheets
{
    private $answers;
    private $includeTopics;
    private $bookTypes;
    private $lessons;

    public function __construct($answers, $includeTopics = true)
    {
        // İlişkileri önceden yükle
        $this->answers = $answers->load(['lesson', 'topic']);
        $this->includeTopics = $includeTopics;
        
        // Kitapçık türlerini belirle
        $this->bookTypes = $this->answers->pluck('book_number')->unique()->sort()->values()->all();
        
        // Dersleri belirle
        $this->lessons = $this->answers->pluck('lesson.name')->unique()->sort()->values()->all();
    }

    public function sheets(): array
    {
        $sheets = [];
        
        foreach ($this->bookTypes as $bookType) {
            $sheets[] = new class($this->answers, $bookType, $this->lessons, $this->includeTopics) implements FromCollection, WithTitle, WithEvents {
                private $answers;
                private $bookType;
                private $lessons;
                private $includeTopics;

                public function __construct($answers, $bookType, $lessons, $includeTopics)
                {
                    $this->answers = $answers;
                    $this->bookType = $bookType;
                    $this->lessons = $lessons;
                    $this->includeTopics = $includeTopics;
                }

                public function collection()
                {
                    // İlk satır - Ders isimleri
                    $headers = [];
                    foreach ($this->lessons as $lesson) {
                        $headers[] = $lesson;
                        $headers[] = '';
                        if ($this->includeTopics) {
                            $headers[] = '';
                        }
                    }

                    // İkinci satır - Alt başlıklar
                    $subHeaders = [];
                    foreach ($this->lessons as $lesson) {
                        $subHeaders[] = 'Soru No';
                        $subHeaders[] = 'Cevap';
                        if ($this->includeTopics) {
                            $subHeaders[] = 'Konu';
                        }
                    }

                    // Soruları düzenle
                    $questions = [];
                    $maxQuestionCount = 0;

                    // Cevapları derslere göre grupla
                    $groupedAnswers = $this->answers
                        ->where('book_number', $this->bookType)
                        ->groupBy('lesson.name');

                    // Her ders için maksimum soru sayısını bul
                    foreach ($this->lessons as $lesson) {
                        $count = $groupedAnswers->get($lesson, collect())->count();
                        $maxQuestionCount = max($maxQuestionCount, $count);
                    }

                    // Soruları düzenle
                    for ($i = 0; $i < $maxQuestionCount; $i++) {
                        $row = [];
                        foreach ($this->lessons as $lesson) {
                            $answer = $groupedAnswers->get($lesson, collect())
                                ->sortBy('question_number')
                                ->values()
                                ->get($i);

                            if ($answer) {
                                $row[] = $answer->question_number;
                                $row[] = $answer->answer;
                                if ($this->includeTopics) {
                                    $topicInfo = '';
                                    try {
                                        if ($answer->topic) {
                                            $topicInfo = sprintf('%s (%s - %d. Sınıf)', 
                                                $answer->topic->name ?? '', 
                                                $answer->topic->code ?? '', 
                                                $answer->topic->grade ?? 0
                                            );
                                        }
                                    } catch (\Exception $e) {
                                        \Log::error('Topic info error: ' . $e->getMessage(), [
                                            'answer_id' => $answer->id,
                                            'lesson' => $lesson,
                                            'book_type' => $this->bookType
                                        ]);
                                    }
                                    $row[] = $topicInfo;
                                }
                            } else {
                                $row[] = '';
                                $row[] = '';
                                if ($this->includeTopics) {
                                    $row[] = '';
                                }
                            }
                        }
                        $questions[] = $row;
                    }

                    // Tüm satırları birleştir
                    return collect([$headers, $subHeaders, ...$questions]);
                }

                public function title(): string
                {
                    return 'Kitapçık ' . $this->bookType;
                }

                public function registerEvents(): array
                {
                    return [
                        AfterSheet::class => function(AfterSheet $event) {
                            $sheet = $event->sheet->getDelegate();
                            $lastColumn = $sheet->getHighestColumn();
                            $lastRow = $sheet->getHighestRow();
                            $colsPerLesson = $this->includeTopics ? 3 : 2;

                            // Ders başlıklarını birleştir
                            $col = 'A';
                            foreach ($this->lessons as $lesson) {
                                $endCol = Coordinate::stringFromColumnIndex(Coordinate::columnIndexFromString($col) + $colsPerLesson - 1);
                                
                                // Ders başlığını birleştir
                                $sheet->mergeCells($col . '1:' . $endCol . '1');
                                
                                // Her dersin çevresine kalın border ekle
                                $sheet->getStyle($col . '1:' . $endCol . $lastRow)->applyFromArray([
                                    'borders' => [
                                        'outline' => [
                                            'borderStyle' => Border::BORDER_MEDIUM,
                                            'color' => ['rgb' => '9CA3AF'],
                                        ],
                                    ],
                                ]);

                                // Soru no ve cevap sütunlarını merkeze hizala
                                $questionCol = $col;
                                $answerCol = Coordinate::stringFromColumnIndex(Coordinate::columnIndexFromString($col) + 1);
                                
                                $sheet->getStyle($questionCol . '3:' . $questionCol . $lastRow)->applyFromArray([
                                    'alignment' => [
                                        'horizontal' => Alignment::HORIZONTAL_CENTER,
                                    ],
                                ]);
                                
                                $sheet->getStyle($answerCol . '3:' . $answerCol . $lastRow)->applyFromArray([
                                    'alignment' => [
                                        'horizontal' => Alignment::HORIZONTAL_CENTER,
                                    ],
                                ]);

                                $col = Coordinate::stringFromColumnIndex(Coordinate::columnIndexFromString($endCol) + 1);
                            }

                            // Başlık stili
                            $sheet->getStyle('A1:' . $lastColumn . '1')->applyFromArray([
                                'font' => [
                                    'bold' => true,
                                    'color' => ['rgb' => 'FFFFFF'],
                                ],
                                'fill' => [
                                    'fillType' => Fill::FILL_SOLID,
                                    'startColor' => ['rgb' => '1F2937'],
                                ],
                                'alignment' => [
                                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                                    'vertical' => Alignment::VERTICAL_CENTER,
                                ],
                            ]);

                            // Alt başlık stili
                            $sheet->getStyle('A2:' . $lastColumn . '2')->applyFromArray([
                                'font' => [
                                    'bold' => true,
                                ],
                                'fill' => [
                                    'fillType' => Fill::FILL_SOLID,
                                    'startColor' => ['rgb' => 'F3F4F6'],
                                ],
                                'alignment' => [
                                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                                ],
                            ]);

                            // İnce iç borderlar
                            $sheet->getStyle('A1:' . $lastColumn . $lastRow)->applyFromArray([
                                'borders' => [
                                    'allBorders' => [
                                        'borderStyle' => Border::BORDER_THIN,
                                        'color' => ['rgb' => 'E5E7EB'],
                                    ],
                                ],
                            ]);

                            // Alternatif satır renklendirmesi
                            for ($i = 3; $i <= $lastRow; $i++) {
                                if ($i % 2 == 0) {
                                    $sheet->getStyle('A' . $i . ':' . $lastColumn . $i)->applyFromArray([
                                        'fill' => [
                                            'fillType' => Fill::FILL_SOLID,
                                            'startColor' => ['rgb' => 'F9FAFB'],
                                        ],
                                    ]);
                                }
                            }

                            // Sütun genişliklerini ayarla
                            foreach (range('A', $lastColumn) as $col) {
                                $sheet->getColumnDimension($col)->setAutoSize(true);
                            }

                            // Satır yüksekliklerini ayarla
                            $sheet->getRowDimension(1)->setRowHeight(30);
                            $sheet->getRowDimension(2)->setRowHeight(25);
                        },
                    ];
                }
            };
        }

        return $sheets;
    }
}
