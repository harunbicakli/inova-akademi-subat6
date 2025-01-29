<?php

namespace App\Exports;

use App\Models\ExamParticipant;
use App\Models\Institution;
use App\Models\Exams\Exam;
use App\Models\Student;
use App\Models\Lesson;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Events\AfterSheet;
use Maatwebsite\Excel\Concerns\WithEvents;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class InstitutionExamExport implements WithMultipleSheets
{
    protected $institution;
    protected $exam;

    public function __construct(Institution $institution, Exam $exam)
    {
        $this->institution = $institution;
        $this->exam = $exam->load(['examSchema.details.lesson', 'participants.student.user', 'participants.student.classroom']);
    }

    public function sheets(): array
    {
        $sheets = [];

        // Genel sonuçlar sayfası
        $sheets[] = new class($this->institution, $this->exam) implements FromCollection, WithTitle, WithStyles, WithHeadings, ShouldAutoSize, WithMapping, WithEvents {
            protected $institution;
            protected $exam;

            public function __construct($institution, $exam)
            {
                $this->institution = $institution;
                $this->exam = $exam;
            }

            public function collection()
            {
                return $this->exam->participants;
            }

            public function title(): string
            {
                return 'Genel Sonuçlar';
            }

            public function headings(): array
            {
                $headings = [
                    ['Kurum Adı: ' . $this->institution->name],
                    ['Sınav Adı: ' . $this->exam->name],
                    ['Sınav Tarihi: ' . $this->exam->exam_date],
                    [''],
                    [
                        'Öğrenci Adı',
                        'Sınıf',
                        'Toplam Net',
                    ]
                ];

                // Ders başlıklarını ekle
                foreach ($this->exam->examSchema->details as $detail) {
                    $headings[4][] = $detail->lesson->name . ' (D)';
                    $headings[4][] = $detail->lesson->name . ' (Y)';
                    $headings[4][] = $detail->lesson->name . ' (B)';
                    $headings[4][] = $detail->lesson->name . ' (Net)';
                }

                return $headings;
            }

            public function map($participant): array
            {
                $classroom = $participant->student->classroom->first();
                $row = [
                    $participant->student->user->name,
                    $classroom?->name ?? '-',
                    $participant->net,
                ];

                // Her ders için sonuçları ekle
                foreach ($this->exam->examSchema->details as $detail) {
                    $lessonNet = collect($participant->rankings['lesson_nets'])
                        ->firstWhere('lesson_id', $detail->lesson_id);

                    if ($lessonNet) {
                        $row[] = $lessonNet['correct_count'];
                        $row[] = $lessonNet['wrong_count'];
                        $row[] = $lessonNet['empty_count'];
                        $row[] = $lessonNet['net'];
                    } else {
                        $row[] = 0;
                        $row[] = 0;
                        $row[] = $detail->question_count;
                        $row[] = 0;
                    }
                }

                return $row;
            }

            public function styles(Worksheet $sheet)
            {
                // Başlık stillerini ayarla
                $sheet->getStyle('A1:A3')->applyFromArray([
                    'font' => [
                        'bold' => true,
                        'size' => 12
                    ],
                    'fill' => [
                        'fillType' => Fill::FILL_SOLID,
                        'startColor' => ['rgb' => 'F3F4F6']
                    ]
                ]);

                // Tablo başlıklarını ayarla
                $lastColumn = $sheet->getHighestColumn();
                $sheet->getStyle('A5:' . $lastColumn . '5')->applyFromArray([
                    'font' => [
                        'bold' => true
                    ],
                    'fill' => [
                        'fillType' => Fill::FILL_SOLID,
                        'startColor' => ['rgb' => 'E5E7EB']
                    ],
                    'borders' => [
                        'allBorders' => [
                            'borderStyle' => Border::BORDER_THIN
                        ]
                    ]
                ]);

                // Tüm hücreleri ortala
                $sheet->getStyle('A1:' . $lastColumn . $sheet->getHighestRow())
                    ->getAlignment()
                    ->setHorizontal(Alignment::HORIZONTAL_CENTER)
                    ->setVertical(Alignment::VERTICAL_CENTER);

                return [
                    5 => ['font' => ['bold' => true]],
                ];
            }

            public function registerEvents(): array
            {
                return [
                    AfterSheet::class => function(AfterSheet $event) {
                        $event->sheet->mergeCells('A1:' . $event->sheet->getHighestColumn() . '1');
                        $event->sheet->mergeCells('A2:' . $event->sheet->getHighestColumn() . '2');
                        $event->sheet->mergeCells('A3:' . $event->sheet->getHighestColumn() . '3');
                    },
                ];
            }
        };

        // Her öğrenci için ayrı sayfa
        foreach ($this->exam->participants as $participant) {
            $sheets[] = new class($participant, $this->exam) implements FromCollection, WithTitle, WithStyles, WithHeadings, ShouldAutoSize, WithMapping {
                protected $participant;
                protected $exam;

                public function __construct($participant, $exam)
                {
                    $this->participant = $participant;
                    $this->exam = $exam;
                }

                public function collection()
                {
                    return collect($this->participant->rankings['lesson_nets']);
                }

                public function title(): string
                {
                    return substr($this->participant->student->user->name, 0, 31);
                }

                public function headings(): array
                {
                    $classroom = $this->participant->student->classroom->first();
                    return [
                        ['Öğrenci Bilgileri'],
                        ['Ad Soyad: ' . $this->participant->student->user->name],
                        ['Sınıf: ' . ($classroom?->name ?? '-')],
                        ['Toplam Net: ' . $this->participant->net],
                        [''],
                        ['Ders', 'Doğru', 'Yanlış', 'Boş', 'Net'],
                    ];
                }

                public function map($lessonNet): array
                {
                    $lesson = $this->exam->examSchema->details
                        ->where('lesson_id', $lessonNet['lesson_id'])
                        ->first()
                        ->lesson;

                    return [
                        $lesson->name,
                        $lessonNet['correct_count'],
                        $lessonNet['wrong_count'],
                        $lessonNet['empty_count'],
                        $lessonNet['net']
                    ];
                }

                public function styles(Worksheet $sheet)
                {
                    // Başlık stillerini ayarla
                    $sheet->getStyle('A1')->applyFromArray([
                        'font' => [
                            'bold' => true,
                            'size' => 14
                        ],
                        'fill' => [
                            'fillType' => Fill::FILL_SOLID,
                            'startColor' => ['rgb' => 'F3F4F6']
                        ]
                    ]);

                    // Öğrenci bilgileri stillerini ayarla
                    $sheet->getStyle('A2:A4')->applyFromArray([
                        'font' => [
                            'bold' => true
                        ]
                    ]);

                    // Tablo başlıklarını ayarla
                    $sheet->getStyle('A6:E6')->applyFromArray([
                        'font' => [
                            'bold' => true
                        ],
                        'fill' => [
                            'fillType' => Fill::FILL_SOLID,
                            'startColor' => ['rgb' => 'E5E7EB']
                        ],
                        'borders' => [
                            'allBorders' => [
                                'borderStyle' => Border::BORDER_THIN
                            ]
                        ]
                    ]);

                    // Tüm hücreleri ortala
                    $sheet->getStyle('A1:E' . $sheet->getHighestRow())
                        ->getAlignment()
                        ->setHorizontal(Alignment::HORIZONTAL_CENTER)
                        ->setVertical(Alignment::VERTICAL_CENTER);

                    // İlk sütunu sola hizala
                    $sheet->getStyle('A1:A' . $sheet->getHighestRow())
                        ->getAlignment()
                        ->setHorizontal(Alignment::HORIZONTAL_LEFT);

                    return [
                        1 => ['font' => ['bold' => true, 'size' => 14]],
                        6 => ['font' => ['bold' => true]],
                    ];
                }
            };
        }

        return $sheets;
    }
}
