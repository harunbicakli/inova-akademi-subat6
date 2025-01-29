<?php

namespace App\Http\Controllers\Admin\Institution\Exams;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Institution;
use App\Models\Exams\Exam;
use Inertia\Inertia;

class ExamFmtController extends Controller
{
    public function importFmt(Request $request, Institution $institution, Exam $exam)
    {
        try {
            return Inertia::render('Admin/Institutions/Exams/Import/Fmt', [
                'institution' => $institution,
                'exam' => $exam->load(['examSchema.details.lesson']),
                'opticalPapers' => $institution->availableOpticalPapers()->get()
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function importFmtStore(Request $request, Institution $institution, Exam $exam)
    {
        dd($request->all());
    }
}
