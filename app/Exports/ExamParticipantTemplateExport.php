<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class ExamParticipantTemplateExport implements FromCollection, WithEvents
{
    private $exam;
    private $lessons;
    private $students;

    public function __construct($exam)
    {
        $this->exam = $exam->load('examSchema.details.lesson');
        $this->lessons = $exam->examSchema->details->pluck('lesson');
        
        // Sınava henüz katılmamış aktif öğrencileri al
        $this->students = $exam->institution->students()
            ->where('is_active', true)
            ->whereDoesntHave('examParticipants', function ($query) use ($exam) {
                $query->where('exam_id', $exam->id);
            })
            ->get();
    }

    public function collection()
    {
        // İlk satır - Ders isimleri
        $headers = [];
        foreach ($this->lessons as $lesson) {
            $headers[] = $lesson->name;
            $headers[] = '';
        }
        $headers[] = 'Öğrenci Bilgileri';
        $headers[] = '';

        // İkinci satır - Alt başlıklar
        $subHeaders = [];
        foreach ($this->lessons as $lesson) {
            $subHeaders[] = 'Doğru';
            $subHeaders[] = 'Yanlış';
        }
        $subHeaders[] = 'Öğrenci ID';
        $subHeaders[] = 'Öğrenci Adı';

        // Öğrenci satırları
        $rows = [];
        foreach ($this->students as $student) {
            $row = [];
            // Her ders için boş alanlar
            foreach ($this->lessons as $lesson) {
                $row[] = '';  // Doğru
                $row[] = '';  // Yanlış
            }
            // Öğrenci bilgileri
            $row[] = $student->id;
            $row[] = $student->name;
            $rows[] = $row;
        }

        return collect([$headers, $subHeaders, ...$rows]);
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $lastColumn = $sheet->getHighestColumn();
                $lastRow = $sheet->getHighestRow();

                // Ders başlıklarını birleştir
                $col = 'A';
                foreach ($this->lessons as $lesson) {
                    $endCol = Coordinate::stringFromColumnIndex(Coordinate::columnIndexFromString($col) + 1);
                    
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

                    // Sütunları merkeze hizala
                    $sheet->getStyle($col . '1:' . $endCol . $lastRow)->applyFromArray([
                        'alignment' => [
                            'horizontal' => Alignment::HORIZONTAL_CENTER,
                        ],
                    ]);

                    $col = Coordinate::stringFromColumnIndex(Coordinate::columnIndexFromString($endCol) + 1);
                }

                // Öğrenci bilgileri sütunlarını birleştir
                $sheet->mergeCells($col . '1:' . $lastColumn . '1');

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

                // Sütun genişliklerini ayarla
                foreach (range('A', $lastColumn) as $col) {
                    $sheet->getColumnDimension($col)->setAutoSize(true);
                }

                // Satır yüksekliklerini ayarla
                $sheet->getRowDimension(1)->setRowHeight(30);
                $sheet->getRowDimension(2)->setRowHeight(25);

                // Öğrenci ID sütununu kilitli yap
                $idColumn = Coordinate::stringFromColumnIndex(Coordinate::columnIndexFromString($lastColumn) - 1);
                $sheet->getStyle($idColumn . '3:' . $idColumn . $lastRow)->getProtection()
                    ->setLocked(true);
                $sheet->getStyle($lastColumn . '3:' . $lastColumn . $lastRow)->getProtection()
                    ->setLocked(true);
            },
        ];
    }
} 