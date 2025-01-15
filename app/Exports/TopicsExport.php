<?php

namespace App\Exports;

use App\Models\Topic;
use App\Models\Lesson;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Illuminate\Support\Collection;
use Carbon\Carbon;

class TopicsExport implements WithMultipleSheets
{
    private $lessonId;
    private $grades;
    private $lesson;

    public function __construct(int $lessonId, $grades = null)
    {
        $this->lessonId = $lessonId;
        $this->grades = is_array($grades) ? $grades : ($grades ? [$grades] : null);
        $this->lesson = Lesson::find($lessonId);
    }

    public function getFileName(): string
    {
        $parts = [$this->lesson->name];

        if ($this->grades) {
            sort($this->grades);
            $parts[] = implode('-', array_map(fn($grade) => $grade, $this->grades));
            $parts[] = 'sinif';
        }

        $parts[] = 'konular';
        $parts[] = Carbon::now()->format('d-m-Y');

        return implode('-', array_map(fn($part) => str_replace(' ', '-', mb_strtolower($part)), $parts)) . '.xlsx';
    }

    public function sheets(): array
    {
        $sheets = [];

        // Eğer belirli sınıflar seçilmişse sadece o sınıfların konularını export et
        if ($this->grades) {
            foreach ($this->grades as $grade) {
                // Sınıfta konu var mı kontrol et
                $hasTopics = Topic::where('lesson_id', $this->lessonId)
                    ->where('grade', $grade)
                    ->exists();

                if ($hasTopics) {
                    $sheets[] = new TopicSheet($this->lessonId, $grade);
                }
            }
            return $sheets;
        }

        // Tüm konuları içeren sheet'i ekle
        $sheets[] = new TopicSheet($this->lessonId);
        
        // Her sınıf için konu kontrolü yap ve varsa sheet ekle
        for ($grade = 9; $grade <= 12; $grade++) {
            $hasTopics = Topic::where('lesson_id', $this->lessonId)
                ->where('grade', $grade)
                ->exists();

            if ($hasTopics) {
                $sheets[] = new TopicSheet($this->lessonId, $grade);
            }
        }

        return $sheets;
    }
}

class TopicSheet implements FromCollection, WithTitle, WithHeadings, WithStyles
{
    private $lessonId;
    private $grade;

    public function __construct(int $lessonId, ?int $grade = null)
    {
        $this->lessonId = $lessonId;
        $this->grade = $grade;
    }

    public function collection(): Collection
    {
        $query = Topic::where('lesson_id', $this->lessonId)
            ->with('lesson')
            ->select('name', 'code', 'grade');

        if ($this->grade) {
            $query->where('grade', $this->grade);
        }

        return $query->orderBy('grade')
            ->orderBy('order')
            ->get()
            ->map(function ($topic) {
                return [
                    'Konu Adı' => $topic->name,
                    'Konu Kodu' => $topic->code,
                    'Sınıf' => $topic->grade . '. Sınıf',
                ];
            });
    }

    public function headings(): array
    {
        return [
            'Konu Adı',
            'Konu Kodu',
            'Sınıf'
        ];
    }

    public function title(): string
    {
        return $this->grade 
            ? $this->grade . '. Sınıf'
            : 'Tüm Sınıflar';
    }

    public function styles(Worksheet $sheet)
    {
        // Başlık satırı stilleri
        $sheet->getStyle('A1:C1')->applyFromArray([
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
        $sheet->getStyle('A1:C' . ($sheet->getHighestRow()))->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => \PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN
                ]
            ]
        ]);

        // Sütun genişliklerini ayarla
        $sheet->getColumnDimension('A')->setWidth(40); // Konu Adı
        $sheet->getColumnDimension('B')->setWidth(15); // Konu Kodu
        $sheet->getColumnDimension('C')->setWidth(15); // Sınıf

        return $sheet;
    }
} 