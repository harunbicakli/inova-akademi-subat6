<?php

namespace App\Http\Controllers\Admin\Institution\Classroom;

use App\Http\Controllers\Controller;
use App\Models\ClassroomAnnouncement;
use App\Models\ClassroomAnnouncementAttachment;
use App\Models\Institution;
use App\Models\InstitutionClassroom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AnnouncementController extends Controller
{
    public function index(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Announcements/Index', [
            'institution' => $institution->only('id', 'name'),
            'classroom' => $classroom->only('id', 'name'),
            'announcements' => Inertia::defer(fn () => ClassroomAnnouncement::where('classroom_id', $classroom->id)
                ->with(['createdBy', 'attachments'])
                ->withCount(['readers'])
                ->latest()
                ->get()
                ->map(function ($announcement) {
                    return [
                        'id' => $announcement->id,
                        'title' => $announcement->title,
                        'content' => $announcement->content,
                        'is_active' => $announcement->is_active,
                        'created_at' => $announcement->created_at,
                        'created_by' => [
                            'id' => $announcement->createdBy->id,
                            'name' => $announcement->createdBy->name,
                        ],
                        'attachments_count' => $announcement->attachments->count(),
                        'readers_count' => $announcement->readers_count,
                        'unread_count' => $announcement->getUnreadCount(),
                    ];
                }))
        ]);
    }

    public function create(Institution $institution, InstitutionClassroom $classroom)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Announcements/Create', [
            'institution' => $institution->only('id', 'name'),
            'classroom' => $classroom->only('id', 'name'),
        ]);
    }

    public function store(Request $request, Institution $institution, InstitutionClassroom $classroom)
    {
        try {
            $request->validate([
                'title' => ['required', 'string', 'max:255'],
                'content' => ['required', 'string'],
                'attachments' => ['nullable', 'array'],
                'attachments.*.type' => ['required', 'in:file,image,link'],
                'attachments.*.title' => ['required', 'string', 'max:255'],
                'attachments.*.file' => ['required_if:attachments.*.type,file,image'],
                'attachments.*.link' => ['required_if:attachments.*.type,link', 'url'],
            ]);

            \DB::beginTransaction();

            $announcement = $classroom->announcements()->create([
                'created_by' => auth()->id(),
                'title' => $request->title,
                'content' => $request->content,
                'is_active' => true,
            ]);

            if ($request->has('attachments')) {
                foreach ($request->attachments as $attachment) {
                    if ($attachment['type'] === 'link') {
                        $announcement->attachments()->create([
                            'type' => 'link',
                            'title' => $attachment['title'],
                            'path' => $attachment['link'],
                        ]);
                    } else {
                        $file = $attachment['file'];
                        
                        // Dosya tipini kontrol et
                        $allowedMimeTypes = [
                            'image/jpeg', 'image/png', 'image/gif', 
                            'application/pdf',
                            'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                            'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                        ];
                        
                        if (!in_array($file->getMimeType(), $allowedMimeTypes)) {
                            throw new \Exception('Desteklenmeyen dosya türü: ' . $file->getMimeType());
                        }

                        // Dosya boyutunu kontrol et (5MB)
                        if ($file->getSize() > 5 * 1024 * 1024) {
                            throw new \Exception('Dosya boyutu 5MB\'dan büyük olamaz.');
                        }

                        // Dosyayı yükle
                        $path = $file->store('classroom-announcements', 'private');
                        if (!$path) {
                            throw new \Exception('Dosya yüklenirken bir hata oluştu');
                        }
                        
                        $announcement->attachments()->create([
                            'type' => $attachment['type'],
                            'title' => $attachment['title'],
                            'path' => $path,
                            'mime_type' => $file->getMimeType(),
                            'size' => $file->getSize(),
                        ]);
                    }
                }
            }

            \DB::commit();

            return redirect()
                ->route('admin.institutions.classrooms.announcements.index', [$institution->id, $classroom->id])
                ->with('success', 'Duyuru başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            \DB::rollBack();

            // Yüklenen dosyaları temizle
            if (isset($announcement) && $announcement->attachments) {
                foreach ($announcement->attachments as $attachment) {
                    if ($attachment->type !== 'link') {
                        Storage::delete($attachment->path);
                    }
                }
            }

            \Log::error('Duyuru oluşturma hatası: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
                'classroom_id' => $classroom->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()
                ->withInput()
                ->with('error', 'Duyuru oluşturulurken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function show(Institution $institution, InstitutionClassroom $classroom, ClassroomAnnouncement $announcement)
    {
        // Önce reader ID'lerini alalım
        $readerIds = $announcement->readers()->pluck('student_id')->toArray();

        return Inertia::render('Admin/Institutions/Classrooms/Announcements/Show', [
            'institution' => $institution->only('id', 'name'),
            'classroom' => $classroom->only('id', 'name'),
            'announcement' => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'content' => $announcement->content,
                'is_active' => $announcement->is_active,
                'created_at' => $announcement->created_at,
                'created_by' => [
                    'id' => $announcement->createdBy->id,
                    'name' => $announcement->createdBy->name,
                ],
                'attachments' => $announcement->attachments->map(function ($attachment) {
                    return [
                        'id' => $attachment->id,
                        'type' => $attachment->type,
                        'title' => $attachment->title,
                        'url' => $attachment->getUrl(),
                        'mime_type' => $attachment->mime_type,
                        'size' => $attachment->size,
                    ];
                }),
                'unread_count' => $announcement->getUnreadCount(),
                'readers_count' => count($readerIds),
            ],
            'readers_data' => Inertia::lazy(fn () => [
                'readers' => $announcement->readers()->with('student.user')->get()->map(function ($reader) {
                    return [
                        'id' => $reader->id,
                        'student' => [
                            'id' => $reader->student->id,
                            'name' => $reader->student->name,
                        ],
                        'read_at' => $reader->read_at,
                    ];
                }),
                'unread_students' => $classroom->students()
                    ->whereNotIn('students.id', $readerIds)
                    ->get()
                    ->map(function ($student) {
                        return [
                            'id' => $student->id,
                            'name' => $student->name,
                        ];
                    })
            ])
        ]);
    }

    public function edit(Institution $institution, InstitutionClassroom $classroom, ClassroomAnnouncement $announcement)
    {
        return Inertia::render('Admin/Institutions/Classrooms/Announcements/Edit', [
            'institution' => $institution->only('id', 'name'),
            'classroom' => $classroom->only('id', 'name'),
            'announcement' => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'content' => $announcement->content,
                'is_active' => $announcement->is_active,
                'attachments' => $announcement->attachments->map(function ($attachment) {
                    return [
                        'id' => $attachment->id,
                        'type' => $attachment->type,
                        'title' => $attachment->title,
                        'url' => $attachment->getUrl(),
                        'mime_type' => $attachment->mime_type,
                        'size' => $attachment->size,
                    ];
                }),
            ],
        ]);
    }

    public function update(Request $request, Institution $institution, InstitutionClassroom $classroom, ClassroomAnnouncement $announcement)
    {
        try {
            $request->validate([
                'title' => ['required', 'string', 'max:255'],
                'content' => ['required', 'string'],
                'attachments' => ['nullable', 'array'],
                'attachments.*.type' => ['required', 'in:file,image,link'],
                'attachments.*.title' => ['required', 'string', 'max:255'],
                'attachments.*.file' => ['required_if:attachments.*.type,file,image'],
                'attachments.*.link' => ['required_if:attachments.*.type,link', 'url'],
                'existing_attachments' => ['nullable', 'array'],
                'existing_attachments.*.id' => ['required', 'exists:classroom_announcement_attachments,id'],
            ]);

            \DB::beginTransaction();

            $announcement->update([
                'title' => $request->title,
                'content' => $request->content,
            ]);

            // Mevcut ekleri sil (existing_attachments'da olmayanları)
            if ($request->has('existing_attachments')) {
                $keepIds = collect($request->existing_attachments)->pluck('id')->toArray();
                $announcement->attachments()
                    ->whereNotIn('id', $keepIds)
                    ->get()
                    ->each(function ($attachment) {
                        if ($attachment->type !== 'link') {
                            Storage::delete($attachment->path);
                        }
                        $attachment->delete();
                    });
            } else {
                // Hiç existing_attachments yoksa tümünü sil
                $announcement->attachments()->get()->each(function ($attachment) {
                    if ($attachment->type !== 'link') {
                        Storage::delete($attachment->path);
                    }
                    $attachment->delete();
                });
            }

            // Yeni ekleri ekle
            if ($request->has('attachments')) {
                foreach ($request->attachments as $attachment) {
                    if ($attachment['type'] === 'link') {
                        $announcement->attachments()->create([
                            'type' => 'link',
                            'title' => $attachment['title'],
                            'path' => $attachment['link'],
                        ]);
                    } else {
                        $file = $attachment['file'];
                        
                        // Dosya tipini kontrol et
                        $allowedMimeTypes = [
                            'image/jpeg', 'image/png', 'image/gif', 
                            'application/pdf',
                            'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                            'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                        ];
                        
                        if (!in_array($file->getMimeType(), $allowedMimeTypes)) {
                            throw new \Exception('Desteklenmeyen dosya türü: ' . $file->getMimeType());
                        }

                        // Dosya boyutunu kontrol et (5MB)
                        if ($file->getSize() > 5 * 1024 * 1024) {
                            throw new \Exception('Dosya boyutu 5MB\'dan büyük olamaz.');
                        }

                        // Dosyayı yükle
                        $path = $file->store('classroom-announcements', 'private');
                        if (!$path) {
                            throw new \Exception('Dosya yüklenirken bir hata oluştu');
                        }
                        
                        $announcement->attachments()->create([
                            'type' => $attachment['type'],
                            'title' => $attachment['title'],
                            'path' => $path,
                            'mime_type' => $file->getMimeType(),
                            'size' => $file->getSize(),
                        ]);
                    }
                }
            }

            \DB::commit();

            return redirect()
                ->route('admin.institutions.classrooms.announcements.index', [$institution->id, $classroom->id])
                ->with('success', 'Duyuru başarıyla güncellendi.');

        } catch (\Exception $e) {
            \DB::rollBack();

            \Log::error('Duyuru güncelleme hatası: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
                'announcement_id' => $announcement->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()
                ->withInput()
                ->with('error', 'Duyuru güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Institution $institution, InstitutionClassroom $classroom, ClassroomAnnouncement $announcement)
    {
        try {
            DB::beginTransaction();

            // Önce ekleri sil
            foreach ($announcement->attachments as $attachment) {
                if ($attachment->type !== 'link' && Storage::disk('private')->exists($attachment->path)) {
                Storage::disk('private')->delete($attachment->path);
                }
            }

            $announcement->attachments->each->delete();
            
            $announcement->delete();

            DB::commit();

            return redirect()->route('admin.institutions.classrooms.announcements.index', [$institution->id, $classroom->id])
                ->with('success', 'Duyuru başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Duyuru silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function deleteAttachment(Institution $institution, InstitutionClassroom $classroom, ClassroomAnnouncementAttachment $attachment)
    {
        try {   
            DB::beginTransaction();

            if ($attachment->type !== 'link' && Storage::disk('private')->exists($attachment->path)) {
                Storage::disk('private')->delete($attachment->path);
            }
            $attachment->delete();
            DB::commit();

            return back()->with('success', 'Ek başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Ek silinirken bir hata oluştu: ' . $e->getMessage());
        }
    }
}
