<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OpticalPaper;
use App\Services\FmtReader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
class OpticalPaperController extends Controller
{
    private array $validationMessages = [
        'name.required' => 'Form adı zorunludur.',
        'name.string' => 'Form adı metin olmalıdır.',
        'name.max' => 'Form adı en fazla :max karakter olabilir.',
        'fmt_file.required' => 'FMT dosyası zorunludur.',
        'fmt_file.file' => 'Geçerli bir dosya yüklenmelidir.',
        'fmt_file.mimes' => 'Dosya .fmt uzantılı olmalıdır.',
        'is_public.boolean' => 'Geçersiz değer.',
        'lesson_matches.required' => 'Ders eşleştirmeleri zorunludur.',
        'lesson_matches.array' => 'Ders eşleştirmeleri dizi formatında olmalıdır.',
        'lesson_matches.*.required' => 'Tüm dersler için eşleştirme yapılmalıdır.',
        'lesson_matches.*.exists' => 'Seçilen ders bulunamadı.',
        'areas.*.selected_type.in' => 'Sayı alanı için geçerli değerler: öğrenci numarası, kurum numarası, telefon numarası, kimlik numarası.'
    ];

    /**
     * Optik formları listele
     */
    public function index()
    {
        try {
            return Inertia::render('Admin/OpticalPapers/Index', [
                'papers' => Inertia::lazy(fn () => OpticalPaper::with(['creator', 'areas.lesson', 'institution'])
                    ->latest()
                    ->get())
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Optik formlar listelenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Yeni optik form oluşturma sayfası
     */
    public function create()
    {
        try {
            session()->forget('optical_paper_temp');
            return Inertia::render('Admin/OpticalPapers/Create');
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * FMT dosyasını geçici olarak kaydet ve parse et
     */
    public function prepareStore(Request $request)
    {
        try {
            $request->validate([
                'fmt_file' => ['required', 'file', function ($attribute, $value, $fail) {
                    if ($value->getClientOriginalExtension() !== 'fmt') {
                        $fail('Dosya .fmt uzantılı olmalıdır.');
                    }
                }],
                'name' => ['required', 'string', 'max:255'],
                'is_public' => ['boolean']
            ], $this->validationMessages);

            // FMT dosyasını geçici olarak sakla
            $file = $request->file('fmt_file');
            $filename = uniqid() . '.' . $file->getClientOriginalExtension();
            $tempPath = $file->storeAs('temp/fmt', $filename, 'private');
            \Log::info('FMT dosya yolu:', [
                'original_name' => $file->getClientOriginalName(),
                'stored_path' => $tempPath,
                'full_path' => Storage::disk('private')->path($tempPath),
                'mime_type' => $file->getMimeType(),
                'extension' => $file->getClientOriginalExtension()
            ]);

            // FMT dosyasını parse et
            $reader = new FmtReader(Storage::disk('private')->get($tempPath));
            $details = $reader->getFmtDetails();

            // Ders alanlarını say
            $lessonCount = collect($details['areas'])
                ->where('name', 'lesson')
                ->count();

            if ($lessonCount === 0) {
                Storage::disk('private')->delete($tempPath);
                return back()->with('error', 'FMT dosyasında ders alanı bulunamadı.');
            }

            // Geçici verileri session'da sakla
            session([
                'optical_paper_temp' => [
                    'name' => $request->name,
                    'original_name' => $file->getClientOriginalName(),
                    'temp_path' => $tempPath,
                    'is_public' => $request->boolean('is_public'),
                    'paper_details' => $details['paper'],
                    'areas' => $details['areas']
                ]
            ]);

            return redirect()->route('admin.optical-papers.match-lessons');

        }catch (\Exception $e) {
            // Geçici dosyayı temizle
            if (isset($tempPath)) {
                Storage::disk('private')->delete($tempPath);
            }

            return back()->with('error', 'FMT dosyası işlenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Ders eşleştirme sayfası
     */
    public function matchLessons()
    {
        try {
            $temp = session('optical_paper_temp');
            if (!$temp) {
                return redirect()->route('admin.optical-papers.create')
                    ->with('error', 'Geçici veriler bulunamadı. Lütfen tekrar başlayın.');
            }

            // Sadece ders alanlarını filtrele
            $lessonAreas = collect($temp['areas'])->filter(function ($area) {
                return $area['name'] === 'lesson' || $area['name'] === 'number';
            })->values();
            return Inertia::render('Admin/OpticalPapers/MatchLessons', [
                'temp' => $temp,
                'lessonAreas' => $lessonAreas
            ]);
        } catch (\Exception $e) {
            return redirect()->route('admin.optical-papers.create')
                ->with('error', 'Ders eşleştirme sayfası yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik formu kaydet
     */
    public function finish(Request $request)
    {
        try {
            $temp = session('optical_paper_temp');
            if (!$temp) {
                return redirect()->route('admin.optical-papers.create')
                    ->with('error', 'Geçici veriler bulunamadı. Lütfen tekrar başlayın.');
            }

            $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'is_public' => ['required', 'boolean'],
                'areas' => ['required', 'array'],
                'areas.*.lesson_id' => ['nullable', 'exists:lessons,id'],
                'areas.*.name' => ['required', 'string'],
                'areas.*.x_start' => ['required', 'integer'],
                'areas.*.x_end' => ['required', 'integer'], 
                'areas.*.y_start' => ['required', 'integer'],
                'areas.*.y_end' => ['required', 'integer'],
                'areas.*.x_length' => ['required', 'integer'],
                'areas.*.y_length' => ['required', 'integer'],
                'areas.*.total_length' => ['required', 'integer'],
                'areas.*.order' => ['required', 'integer'],
                'areas.*.selected_type' => ['nullable', 'in:student_number,institution_number,phone,identity_number']
            ], $this->validationMessages);

            // FMT dosyasını kalıcı dizine taşı
            $permanentFilename = uniqid() . '.fmt';
            $permanentPath = Storage::disk('private')->putFileAs(
                'optical_papers',
                Storage::disk('private')->path($temp['temp_path']),
                $permanentFilename
            );

            // OpticalPaper oluştur
            $paper = OpticalPaper::create([
                'name' => $request->name,
                'original_name' => $temp['original_name'],
                'path' => $permanentPath,
                'paper_details' => $temp['paper_details'],
                'is_public' => $request->is_public,
                'created_by' => auth()->id()
            ]);

            $preparedAreas = [];
            foreach ($request->areas as $area) {
                if($area['name'] === 'number'){
                    $area['name'] = $area['selected_type'];
                }
                $preparedAreas[] = [
                    'name' => $area['name'],
                    'x_start' => $area['x_start'],
                    'x_end' => $area['x_end'],
                    'y_start' => $area['y_start'],
                    'y_end' => $area['y_end'],
                    'x_length' => $area['x_length'],
                    'y_length' => $area['y_length'],
                    'total_length' => $area['total_length'],
                    'order' => $area['order'],
                    'lesson_id' => $area['lesson_id'],
                    'level' => $area['level'],
                    'position' => $area['position'],
                    'allowed_chars' => $area['allowed_chars'],
                    'format' => $area['format']
                ];
            }
            foreach ($temp['areas'] as $area) {
               if($area['name'] !== 'lesson' && $area['name'] !== 'number'){
                    $preparedAreas[] = [
                        'name' => $area['name'],
                        'x_start' => $area['x_start'],
                        'x_end' => $area['x_end'],
                        'y_start' => $area['y_start'],
                        'y_end' => $area['y_end'],
                        'x_length' => $area['x_length'],
                        'y_length' => $area['y_length'],
                        'total_length' => $area['total_length'],
                        'order' => $area['order'],
                        'level' => $area['level'],
                        'position' => $area['position'],
                        'allowed_chars' => $area['allowed_chars'],
                        'format' => $area['format']
                    ];
               }
            }
            // order'a göre sırala
            usort($preparedAreas, function($a, $b) {
                return $a['order'] - $b['order'];
            });
            $paper->areas()->createMany($preparedAreas);

            // Geçici dosyayı ve session'ı temizle
            Storage::disk('private')->delete($temp['temp_path']);
            session()->forget('optical_paper_temp');

            return redirect()->route('admin.optical-papers.show', $paper)
                ->with('success', 'Optik form başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            return back()->with('error', 'Optik form kaydedilirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik form detayları
     */
    public function show(OpticalPaper $opticalPaper)
    {
        try {
            return Inertia::render('Admin/OpticalPapers/Show', [
                'paper' => $opticalPaper->load(['creator', 'areas.lesson', 'institution'])
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Optik form detayları yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik form düzenleme sayfası
     */
    public function edit(OpticalPaper $opticalPaper)
    {
        try {
            return Inertia::render('Admin/OpticalPapers/Edit', [
                'paper' => $opticalPaper->load(['creator', 'areas.lesson'])
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Optik form düzenleme sayfası yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik form güncelle
     */
    public function update(Request $request, OpticalPaper $opticalPaper)
    {
        try {
            $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'is_public' => ['boolean'],
                'areas' => ['required', 'array'],
                'areas.*.lesson_id' => ['nullable', 'exists:lessons,id']
            ], $this->validationMessages);

            $opticalPaper->update([
                'name' => $request->name,
                'is_public' => $request->boolean('is_public')
            ]);
            foreach(collect($request->areas)->where('name', 'lesson') as $area){
                $opticalPaper->areas()->where('id', $area['id'])->update(['lesson_id' => $area['lesson_id']]);
            }
            return redirect()->route('admin.optical-papers.show', $opticalPaper)
                ->with('success', 'Optik form başarıyla güncellendi.');

        } catch (\Exception $e) {
            return back()->with('error', 'Optik form güncellenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik form sil
     */
    public function destroy(OpticalPaper $opticalPaper)
    {
        try {
            DB::beginTransaction();
            // Dosyayı sil
            Storage::disk('private')->delete($opticalPaper->path);
            
            // Kaydı sil (areas cascade ile silinecek)
            $opticalPaper->delete();
            DB::commit();
            return redirect()->route('admin.optical-papers.index')
                ->with('success', 'Optik form başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Optik form silinirken hata oluştu: ' . $e->getMessage());
        }
    }
}
