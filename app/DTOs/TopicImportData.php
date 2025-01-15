<?php

namespace App\DTOs;

class TopicImportData
{
    public array $rows = [];
    public array $lessonGroups = [];
    public ?array $headerMap = null;
    public bool $hasLessonColumn = false;
    public bool $hasGradeColumn = false;
    public int $totalRows = 0;
    public array $uniqueLessonNames = [];
    public array $uniqueGrades = [];
    public array $errors = [];

    public function __construct(array $data = [])
    {
        $this->rows = $data['rows'] ?? [];
        $this->lessonGroups = $data['lessonGroups'] ?? [];
        $this->headerMap = $data['headerMap'] ?? null;
        $this->hasLessonColumn = $data['hasLessonColumn'] ?? false;
        $this->hasGradeColumn = $data['hasGradeColumn'] ?? false;
        $this->totalRows = $data['totalRows'] ?? 0;
        $this->uniqueLessonNames = $data['uniqueLessonNames'] ?? [];
        $this->uniqueGrades = $data['uniqueGrades'] ?? [];
        $this->errors = $data['errors'] ?? [];
    }

    public function toArray(): array
    {
        return [
            'rows' => $this->rows,
            'lessonGroups' => $this->lessonGroups,
            'headerMap' => $this->headerMap,
            'hasLessonColumn' => $this->hasLessonColumn,
            'hasGradeColumn' => $this->hasGradeColumn,
            'totalRows' => $this->totalRows,
            'uniqueLessonNames' => $this->uniqueLessonNames,
            'uniqueGrades' => $this->uniqueGrades,
            'errors' => $this->errors
        ];
    }

    public function addError(string $message): void
    {
        $this->errors[] = $message;
    }

    public function hasErrors(): bool
    {
        return !empty($this->errors);
    }

    public function needsLessonMapping(): bool
    {
        return $this->hasLessonColumn && !empty($this->uniqueLessonNames);
    }

    public function needsGradeSelection(): bool
    {
        return !$this->hasGradeColumn || empty($this->uniqueGrades);
    }
} 