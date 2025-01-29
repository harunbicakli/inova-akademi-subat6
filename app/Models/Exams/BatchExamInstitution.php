<?php

namespace App\Models\Exams;

use App\Models\Institution;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BatchExamInstitution extends Model
{
    protected $fillable = [
        'batch_exam_id',
        'institution_id'
    ];

    public function batchExam(): BelongsTo
    {
        return $this->belongsTo(BatchExam::class);
    }

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }
}
