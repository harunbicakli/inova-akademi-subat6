<?php

namespace App\Exports;

use App\Models\InstitutionClassroomCurriculum;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Maatwebsite\Excel\Concerns\WithCustomStartCell;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class CurriculumExport implements WithMultipleSheets
{
    protected $curriculums;
    protected $uniqueCode;

    public function __construct($curriculums)
    {
        $this->curriculums = $curriculums;
        $this->uniqueCode = strtoupper(Str::random(6));
    }

    public function sheets(): array
    {
        $sheets = [];

        // Ana sheet (Tüm dersler)
        $sheets[] = new CurriculumMainSheet($this->curriculums, 'Tüm Dersler');

        // Her ders için ayrı sheet
        $lessonGroups = collect();
        foreach ($this->curriculums as $curriculum) {
            foreach ($curriculum->topics as $topic) {
                $lessonGroups[$topic->lesson->id] = $topic->lesson->name;
            }
        }

        foreach ($lessonGroups as $lessonId => $lessonName) {
            $sheets[] = new CurriculumLessonSheet($this->curriculums, $lessonName, $lessonId);
        }

        return $sheets;
    }

    public function getUniqueCode(): string
    {
        return $this->uniqueCode;
    }
}

class CurriculumMainSheet implements FromCollection, WithHeadings, WithMapping, WithStyles, WithCustomStartCell, WithEvents
{
    protected $curriculums;
    protected $sheetName;
    protected $rowCount = 1;

    public function __construct($curriculums, $sheetName)
    {
        $this->curriculums = $curriculums;
        $this->sheetName = $sheetName;
    }

    public function collection()
    {
        return $this->curriculums;
    }

    public function headings(): array
    {
        return [
            'Hafta',
            'Ders',
            'Konu',
            'Konu Kodu',
            'Sınıf',
        ];
    }

    public function map($curriculum): array
    {
        $rows = [];
        
        foreach ($curriculum->topics as $topic) {
            foreach ($topic->topic_ids as $topicId) {
                $topicModel = \App\Models\Topic::find($topicId);
                if (!$topicModel) continue;

                $rows[] = [
                    $curriculum->week_name,
                    $topic->lesson->name,
                    $topicModel->name,
                    $topicModel->code,
                    $topicModel->grade . '. Sınıf',
                ];
            }
        }

        $this->rowCount += count($rows);
        return $rows;
    }

    public function styles(Worksheet $sheet)
    {
        $sheet->setTitle($this->sheetName);

        // Başlık stili - Sadece ilk satır için beyaz yazı ve koyu mavi arkaplan
        $sheet->getStyle('A1:E1')->applyFromArray([
            'font' => [
                'bold' => true,
                'color' => ['rgb' => 'FFFFFF'],
            ],
            'fill' => [
                'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => '2196F3'],
            ],
        ]);

        // Tüm hücreler için border
        $sheet->getStyle('A1:E' . ($this->rowCount - 1))->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => \PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN,
                ],
            ],
        ]);

        // Sütun genişliklerini ayarla
        $sheet->getColumnDimension('A')->setWidth(30);
        $sheet->getColumnDimension('B')->setWidth(20);
        $sheet->getColumnDimension('C')->setWidth(40);
        $sheet->getColumnDimension('D')->setWidth(15);
        $sheet->getColumnDimension('E')->setWidth(15);
    }

    public function startCell(): string
    {
        return 'A1';
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $event->sheet->getDelegate()->setAutoFilter('A1:E1');
            },
        ];
    }
}

class CurriculumLessonSheet extends CurriculumMainSheet
{
    protected $lessonId;

    public function __construct($curriculums, $sheetName, $lessonId)
    {
        parent::__construct($curriculums, $sheetName);
        $this->lessonId = $lessonId;
    }

    public function map($curriculum): array
    {
        $rows = [];
        
        foreach ($curriculum->topics as $topic) {
            // Sadece ilgili dersin konularını göster
            if ($topic->lesson_id !== $this->lessonId) continue;

            foreach ($topic->topic_ids as $topicId) {
                $topicModel = \App\Models\Topic::find($topicId);
                if (!$topicModel) continue;

                $rows[] = [
                    $curriculum->week_name,
                    $topic->lesson->name,
                    $topicModel->name,
                    $topicModel->code,
                    $topicModel->grade . '. Sınıf',
                ];
            }
        }

        $this->rowCount += count($rows);
        return $rows;
    }
} 