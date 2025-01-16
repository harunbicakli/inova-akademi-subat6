<?php

namespace App\Exports;

use App\Models\Lesson;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Cell\DataValidation;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class TopicsTemplateExport implements FromCollection, WithHeadings, WithStyles, WithEvents
{
    private $lessons;

    public function __construct()
    {
        $this->lessons = Lesson::pluck('name')->toArray();
    }

    public function collection(): Collection
    {
        return collect([
            [
                'Konu Adı' => 'Örnek Konu 1',
                'Ders Adı' => $this->lessons[0] ?? 'Matematik',
                'Konu Kodu' => 'MAT-001',
                'Sınıf' => '9. Sınıf'
            ],
            [
                'Konu Adı' => 'Örnek Konu 2',
                'Ders Adı' => $this->lessons[1] ?? 'Fizik',
                'Konu Kodu' => 'FIZ-001',
                'Sınıf' => '10. Sınıf'
            ]
        ]);
    }

    public function headings(): array
    {
        return [
            'Konu Adı',
            'Ders Adı',
            'Konu Kodu',
            'Sınıf'
        ];
    }

    public function styles(Worksheet $sheet)
    {
        // Başlık satırı stilleri
        $sheet->getStyle('A1:D1')->applyFromArray([
            'font' => [
                'bold' => true,
                'color' => ['rgb' => 'FFFFFF']
            ],
            'fill' => [
                'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => '2B5797']
            ]
        ]);

        // Tüm hücrelere border ekle
        $sheet->getStyle('A1:D3')->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => \PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN
                ]
            ]
        ]);

        // Sütun genişliklerini ayarla
        $sheet->getColumnDimension('A')->setWidth(40); // Konu Adı
        $sheet->getColumnDimension('B')->setWidth(20); // Ders Adı
        $sheet->getColumnDimension('C')->setWidth(15); // Konu Kodu
        $sheet->getColumnDimension('D')->setWidth(15); // Sınıf

        // İlk satırı dondur
        $sheet->freezePane('A2');

        return $sheet;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                // Ders Adı sütunu için dropdown validation (B sütunu)
                $validation = $event->sheet->getCell('B2')->getDataValidation();
                $validation->setType(DataValidation::TYPE_LIST)
                    ->setErrorStyle(DataValidation::STYLE_INFORMATION)
                    ->setAllowBlank(false)
                    ->setShowInputMessage(true)
                    ->setShowErrorMessage(true)
                    ->setShowDropDown(true)
                    ->setErrorTitle('Hatalı Giriş')
                    ->setError('Lütfen listeden bir ders seçin.')
                    ->setPromptTitle('Ders Seçimi')
                    ->setPrompt('Lütfen listeden bir ders seçin')
                    ->setFormula1(sprintf('"%s"', implode(',', $this->lessons)));

                // Validation'ı B2:B1000 aralığına uygula
                for ($i = 2; $i <= 1000; $i++) {
                    $event->sheet->getCell("B{$i}")->setDataValidation(clone $validation);
                }
            }
        ];
    }
} 