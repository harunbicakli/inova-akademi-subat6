<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\InstitutionClassroomCurriculumTopic;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InstitutionClassroomCurriculumTopicController extends Controller
{
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'curriculum_id' => 'required|exists:institution_classroom_curriculums,id',
                'lesson_id' => 'required|exists:lessons,id',
                'topic_ids' => 'required|array',
                'topic_ids.*' => 'required|integer'
            ], [
                'curriculum_id.required' => 'Müfredat seçimi zorunludur.',
                'curriculum_id.exists' => 'Seçilen müfredat geçerli değil.',
                'lesson_id.required' => 'Ders seçimi zorunludur.',
                'lesson_id.exists' => 'Seçilen ders geçerli değil.',
                'topic_ids.required' => 'Konu seçimi zorunludur.',
                'topic_ids.array' => 'Konular listesi geçerli değil.',
                'topic_ids.*.required' => 'Konu seçimi zorunludur.',
                'topic_ids.*.integer' => 'Geçersiz konu ID\'si.'
            ]);

            DB::beginTransaction();

            InstitutionClassroomCurriculumTopic::create($validated);

            DB::commit();

            return back()->with('success', 'Müfredat konusu başarıyla eklendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Müfredat konusu eklenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function update(Request $request, InstitutionClassroomCurriculumTopic $topic)
    {
        try {
            $validated = $request->validate([
                'topic_ids' => 'required|array',
                'topic_ids.*' => 'required|integer'
            ], [
                'topic_ids.required' => 'Konu seçimi zorunludur.',
                'topic_ids.array' => 'Konular listesi geçerli değil.',
                'topic_ids.*.required' => 'Konu seçimi zorunludur.',
                'topic_ids.*.integer' => 'Geçersiz konu ID\'si.'
            ]);

            DB::beginTransaction();

            $topic->update($validated);

            DB::commit();

            return back()->with('success', 'Müfredat konusu başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Müfredat konusu güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }
} 