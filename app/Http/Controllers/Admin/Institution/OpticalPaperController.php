<?php

namespace App\Http\Controllers\Admin\Institution;

use App\Http\Controllers\Controller;
use App\Models\OpticalPaper;
use App\Services\FmtReader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use App\Models\Institution;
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
    public function index(Institution $institution)
    {
        try {
            return Inertia::render('Admin/Institutions/OpticalPapers/Index', [
                'papers' => Inertia::lazy(fn () => $institution->opticalPapers()
                    ->with(['creator', 'areas.lesson'])
                    ->latest()
                    ->get()),
                'institution' => $institution->only('id', 'name')
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Optik formlar listelenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Yeni optik form oluşturma sayfası
     */
    public function create(Institution $institution)
    {
        try {
            session()->forget('optical_paper_temp_institution');
            return Inertia::render('Admin/Institutions/OpticalPapers/Create', [
                'institution' => $institution->only('id', 'name')
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * FMT dosyasını geçici olarak kaydet ve parse et
     */
    public function prepareStore(Request $request, Institution $institution)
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
            $tempPath = $file->store('temp/fmt', 'private');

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
                'optical_paper_temp_institution' => [
                    'name' => $request->name,
                    'original_name' => $file->getClientOriginalName(),
                    'temp_path' => $tempPath,
                    'is_public' => $request->boolean('is_public'),
                    'paper_details' => $details['paper'],
                    'areas' => $details['areas']
                ]
            ]);

            return redirect()->route('admin.institutions.optical-papers.match-lessons', $institution->id);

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
    public function matchLessons(Institution $institution)
    {
        try {
            $temp = session('optical_paper_temp_institution');
            if (!$temp) {
                return redirect()->route('admin.institutions.optical-papers.create', $institution->id)
                    ->with('error', 'Geçici veriler bulunamadı. Lütfen tekrar başlayın.');
            }

            // Sadece ders alanlarını filtrele
            $lessonAreas = collect($temp['areas'])->filter(function ($area) {
                return $area['name'] === 'lesson' || $area['name'] === 'number';
            })->values();
            return Inertia::render('Admin/Institutions/OpticalPapers/MatchLessons', [
                'temp' => $temp,
                'lessonAreas' => $lessonAreas,
                'institution' => $institution->only('id', 'name')
            ]);
        } catch (\Exception $e) {
            return redirect()->route('admin.institutions.optical-papers.create', $institution->id)
                ->with('error', 'Ders eşleştirme sayfası yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik formu kaydet
     */
    public function finish(Request $request, Institution $institution)
    {
        try {
            $temp = session('optical_paper_temp_institution');
            if (!$temp) {
                return redirect()->route('admin.institutions.optical-papers.create', $institution->id)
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
            $permanentPath = Storage::disk('private')->putFile(
                'optical_papers', 
                Storage::disk('private')->path($temp['temp_path'])
            );

            // OpticalPaper oluştur
            $paper = $institution->opticalPapers()->create([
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
            session()->forget('optical_paper_temp_institution');

            return redirect()->route('admin.institutions.optical-papers.show', [$institution->id, $paper->id])
                ->with('success', 'Optik form başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            return back()->with('error', 'Optik form kaydedilirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik form detayları
     */
    public function show(Institution $institution, OpticalPaper $opticalPaper)
    {
        try {
            return Inertia::render('Admin/Institutions/OpticalPapers/Show', [
                'paper' => $opticalPaper->load(['creator', 'areas.lesson']),
                'institution' => $institution->only('id', 'name')
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Optik form detayları yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik form düzenleme sayfası
     */
    public function edit(Institution $institution, OpticalPaper $opticalPaper)
    {
        try {
            return Inertia::render('Admin/Institutions/OpticalPapers/Edit', [
                'paper' => $opticalPaper->load(['creator', 'areas.lesson']),
                'institution' => $institution->only('id', 'name')
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Optik form düzenleme sayfası yüklenirken hata oluştu: ' . $e->getMessage());
        }
    }

    /**
     * Optik form güncelle
     */
    public function update(Request $request, Institution $institution, OpticalPaper $opticalPaper)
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
    public function destroy(Institution $institution, OpticalPaper $opticalPaper)
    {
        try {
            DB::beginTransaction();
            // Dosyayı sil
            Storage::disk('private')->delete($opticalPaper->path);
            
            // Kaydı sil (areas cascade ile silinecek)
            $opticalPaper->delete();
            DB::commit();
            return redirect()->route('admin.institutions.optical-papers.index', $institution->id)
                ->with('success', 'Optik form başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Optik form silinirken hata oluştu: ' . $e->getMessage());
        }
    }
}
