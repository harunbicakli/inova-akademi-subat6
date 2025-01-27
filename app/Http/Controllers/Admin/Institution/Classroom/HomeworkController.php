<?php

namespace App\Http\Controllers\Admin\Institution\Classroom;

use App\Http\Controllers\Controller;
use App\Models\ClassroomHomework;
use App\Models\ClassroomHomeworkAttachment;
use App\Models\Institution;
use App\Models\InstitutionClassroom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class HomeworkController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Homeworks/Index', [
            'institution' => $institution,
            'classroom' => $classroom,
            'homeworks' => Inertia::lazy(fn () => $classroom->homeworks()
                ->with(['lesson', 'createdBy', 'attachments'])
                ->latest()
                ->get()
            ),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Homeworks/Create', [
            'institution' => $institution,
            'classroom' => $classroom,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Institution $institution, InstitutionClassroom $classroom)
    {
        try {
            DB::beginTransaction();

            $data = $request->validate([
                'title' => 'required|string|max:255',
                'content' => 'required|string',
                'lesson_id' => 'required|exists:lessons,id',
                'due_date' => 'required|date',
                'attachments' => 'nullable|array',
                'attachments.*.type' => 'required|in:file,image,link',
                'attachments.*.title' => 'required|string|max:255',
                'attachments.*.file' => 'required_if:attachments.*.type,file,image|file',
                'attachments.*.link' => 'required_if:attachments.*.type,link|url',
            ], [
                'title.required' => 'Başlık alanı zorunludur.',
                'title.max' => 'Başlık en fazla 255 karakter olabilir.',
                'content.required' => 'İçerik alanı zorunludur.',
                'lesson_id.required' => 'Ders seçimi zorunludur.',
                'lesson_id.exists' => 'Seçilen ders bulunamadı.',
                'due_date.required' => 'Son teslim tarihi zorunludur.',
                'due_date.date' => 'Geçerli bir tarih giriniz.',
                'attachments.*.type.required' => 'Dosya türü zorunludur.',
                'attachments.*.type.in' => 'Geçersiz dosya türü.',
                'attachments.*.title.required' => 'Dosya başlığı zorunludur.',
                'attachments.*.title.max' => 'Dosya başlığı en fazla 255 karakter olabilir.',
                'attachments.*.file.required_if' => 'Dosya seçimi zorunludur.',
                'attachments.*.link.required_if' => 'Link alanı zorunludur.',
                'attachments.*.link.url' => 'Geçerli bir URL giriniz.',
            ]);

            $homework = $classroom->homeworks()->create([
                'title' => $data['title'],
                'content' => $data['content'],
                'lesson_id' => $data['lesson_id'],
                'due_date' => $data['due_date'],
                'created_by' => auth()->id(),
                'is_active' => true
            ]);

            if (isset($data['attachments'])) {
                foreach ($data['attachments'] as $attachment) {
                    if ($attachment['type'] === 'link') {
                        $homework->attachments()->create([
                            'type' => 'link',
                            'title' => $attachment['title'],
                            'path' => $attachment['link']
                        ]);
                    } else {
                        $file = $attachment['file'];
                        $path = $file->store('homework-attachments', 'private');
                        
                        $homework->attachments()->create([
                            'type' => $attachment['type'],
                            'title' => $attachment['title'],
                            'path' => $path,
                            'mime_type' => $file->getMimeType(),
                            'size' => $file->getSize()
                        ]);
                    }
                }
            }

            DB::commit();

            return redirect()->route('admin.institutions.classrooms.homeworks.index', [
                $institution->id,
                $classroom->id
            ])->with('success', 'Ödev başarıyla oluşturuldu.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            DB::rollBack();

            // Yüklenen dosyaları temizle
            if (isset($homework) && $homework->attachments) {
                foreach ($homework->attachments as $attachment) {
                    if ($attachment->type !== 'link') {
                        Storage::disk('private')->delete($attachment->path);
                    }
                }
            }

            return back()->with('error', 'Ödev oluşturulurken bir hata oluştu: ' . $e->getMessage())->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Institution $institution, InstitutionClassroom $classroom, ClassroomHomework $homework)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Homeworks/Show', [
            'institution' => $institution,
            'classroom' => $classroom,
            'homework' => Inertia::lazy(fn () => $homework->load(['lesson', 'createdBy', 'attachments'])),
            'answers' => Inertia::lazy(fn () => $homework->answers()->with(['student', 'attachments'])->get()),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Institution $institution, InstitutionClassroom $classroom, ClassroomHomework $homework)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Homeworks/Edit', [
            'institution' => $institution,
            'classroom' => $classroom,
            'homework' => $homework->load(['lesson', 'attachments']),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Institution $institution, InstitutionClassroom $classroom, ClassroomHomework $homework)
    {
        try {
            DB::beginTransaction();

            $data = $request->validate([
                'title' => 'required|string|max:255',
                'content' => 'required|string',
                'lesson_id' => 'required|exists:lessons,id',
                'due_date' => 'required|date',
                'is_active' => 'required|boolean',
                'attachments' => 'nullable|array',
                'attachments.*.type' => 'required|in:file,image,link',
                'attachments.*.title' => 'required|string|max:255',
                'attachments.*.file' => 'required_if:attachments.*.type,file,image|file',
                'attachments.*.link' => 'required_if:attachments.*.type,link|url',
            ], [
                'title.required' => 'Başlık alanı zorunludur.',
                'title.max' => 'Başlık en fazla 255 karakter olabilir.',
                'content.required' => 'İçerik alanı zorunludur.',
                'lesson_id.required' => 'Ders seçimi zorunludur.',
                'lesson_id.exists' => 'Seçilen ders bulunamadı.',
                'due_date.required' => 'Son teslim tarihi zorunludur.',
                'due_date.date' => 'Geçerli bir tarih giriniz.',
                'is_active.required' => 'Durum alanı zorunludur.',
                'is_active.boolean' => 'Geçersiz durum değeri.',
                'attachments.*.type.required' => 'Dosya türü zorunludur.',
                'attachments.*.type.in' => 'Geçersiz dosya türü.',
                'attachments.*.title.required' => 'Dosya başlığı zorunludur.',
                'attachments.*.title.max' => 'Dosya başlığı en fazla 255 karakter olabilir.',
                'attachments.*.file.required_if' => 'Dosya seçimi zorunludur.',
                'attachments.*.link.required_if' => 'Link alanı zorunludur.',
                'attachments.*.link.url' => 'Geçerli bir URL giriniz.',
            ]);

            $homework->update([ 
                'title' => $data['title'],
                'content' => $data['content'],
                'lesson_id' => $data['lesson_id'],
                'due_date' => $data['due_date'],
                'is_active' => $data['is_active'],
            ]);

            if (isset($data['attachments'])) {
                foreach ($data['attachments'] as $attachment) {
                    if (!isset($attachment['id'])) {
                        if ($attachment['type'] === 'link') {
                            $homework->attachments()->create([
                                'type' => 'link',
                                'title' => $attachment['title'],
                                'path' => $attachment['link']
                            ]);
                        } else {
                            $file = $attachment['file'];
                            $path = $file->store('homework-attachments', 'private');
                            
                            $homework->attachments()->create([
                                'type' => $attachment['type'],
                                'title' => $attachment['title'],
                                'path' => $path,
                                'mime_type' => $file->getMimeType(),
                                'size' => $file->getSize()
                            ]);
                        }
                    }
                }
            }

            DB::commit();

            return redirect()->route('admin.institutions.classrooms.homeworks.show', [
                $institution->id,
                $classroom->id,
                $homework->id
            ])->with('success', 'Ödev başarıyla güncellendi.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ödev güncellenirken bir hata oluştu: ' . $e->getMessage())->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Institution $institution, InstitutionClassroom $classroom, ClassroomHomework $homework)
    {
        try {
            DB::beginTransaction();

            foreach ($homework->attachments as $attachment) {
                if ($attachment->type !== 'link' && Storage::disk('private')->exists($attachment->path)) {
                    Storage::disk('private')->delete($attachment->path);
                }
            }

            $homework->delete();

            DB::commit();

            return redirect()->route('admin.institutions.classrooms.homeworks.index', [
                $institution->id,
                $classroom->id
            ])->with('success', 'Ödev başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ödev silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function deleteAttachment(Institution $institution, InstitutionClassroom $classroom, ClassroomHomework $homework, ClassroomHomeworkAttachment $attachment)
    {
        try {
            DB::beginTransaction();

            if ($attachment->type !== ClassroomHomeworkAttachment::TYPE_LINK) {
                Storage::disk('private')->delete($attachment->path);
            }

            $attachment->delete();

            DB::commit();

            return back()->with('success', 'Dosya başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Dosya silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }
}
