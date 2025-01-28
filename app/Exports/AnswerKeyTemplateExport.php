<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class AnswerKeyTemplateExport implements WithMultipleSheets
{
    private $schema;
    private $bookTypes;

    public function __construct($schema, $bookTypes)
    {
        $this->schema = $schema;
        $this->bookTypes = $bookTypes;
    }

    public function sheets(): array
    {
        $sheets = [];
        
        foreach ($this->bookTypes as $bookType) {
            $sheets[] = new class($this->schema, $bookType) implements FromCollection, WithTitle, WithEvents {
                private $schema;
                private $bookType;

                public function __construct($schema, $bookType)
                {
                    $this->schema = $schema;
                    $this->bookType = $bookType;
                }

                public function collection()
                {
                    // Başlık satırı
                    $headers = ['Ders', 'Soru No', 'Cevap', 'Konu Kodu'];

                    // Örnek veriler
                    $rows = [];
                    foreach ($this->schema->details as $detail) {
                        $lesson = $detail->lesson;
                        
                        // Her ders için soru sayısı kadar örnek satır ekle
                        for ($i = 1; $i <= $detail->question_count; $i++) {
                            $rows[] = [
                                $lesson->name,
                                $i,
                                '', // Cevap boş bırakılır
                                '' // Konu kodu boş bırakılır
                            ];
                        }
                    }

                    return collect([$headers, ...$rows]);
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
                                ],
                            ]);

                            // Tüm hücrelere border ekle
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

                            // Alternatif satır renklendirmesi
                            for ($i = 2; $i <= $lastRow; $i++) {
                                if ($i % 2 == 0) {
                                    $sheet->getStyle('A' . $i . ':' . $lastColumn . $i)->applyFromArray([
                                        'fill' => [
                                            'fillType' => Fill::FILL_SOLID,
                                            'startColor' => ['rgb' => 'F9FAFB'],
                                        ],
                                    ]);
                                }
                            }

                            // Freeze ilk satır
                            $sheet->freezePane('A2');

                            // Veri doğrulama - Cevap sütunu için
                            $validation = $sheet->getCell('C2')->getDataValidation();
                            $validation->setType(\PhpOffice\PhpSpreadsheet\Cell\DataValidation::TYPE_LIST);
                            $validation->setErrorStyle(\PhpOffice\PhpSpreadsheet\Cell\DataValidation::STYLE_INFORMATION);
                            $validation->setAllowBlank(false);
                            $validation->setShowInputMessage(true);
                            $validation->setShowErrorMessage(true);
                            $validation->setShowDropDown(true);
                            $validation->setFormula1('"A,B,C,D,E"');
                            $validation->setErrorTitle('Geçersiz Cevap');
                            $validation->setError('Lütfen A,B,C,D veya E seçiniz.');
                            $validation->setPromptTitle('Cevap Seçimi');
                            $validation->setPrompt('A,B,C,D veya E seçiniz.');

                            // Veri doğrulamayı tüm cevap sütununa uygula
                            $sheet->setDataValidation('C2:C' . $lastRow, $validation);
                        },
                    ];
                }
            };
        }

        return $sheets;
    }
} 