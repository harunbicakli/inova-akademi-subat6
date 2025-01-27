<?php

namespace App\Http\Controllers\Admin\Institution;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionAcademicPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AcademicPeriodController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'role:admin']);
    }

    public function index(Institution $institution): Response
    {
        return Inertia::render('Admin/Institutions/AcademicPeriods/Index', [
            'institution' => $institution,
            'academicPeriods' => Inertia::defer(fn () => $institution->academicPeriods()->orderBy('start_date', 'desc')->get())
        ]);
    }

    public function store(Request $request, Institution $institution)
    {
        $validated = $request->validate([
            'start_date' => [
                'required',
                'date',
                Rule::unique('institution_academic_periods')
                    ->where('institution_id', $institution->id)
                    ->where(function ($query) use ($request) {
                        return $query->where(function ($q) use ($request) {
                            $q->where('start_date', '<=', $request->start_date)
                                ->where('end_date', '>=', $request->start_date);
                        })->orWhere(function ($q) use ($request) {
                            $q->where('start_date', '<=', $request->end_date)
                                ->where('end_date', '>=', $request->end_date);
                        });
                    })
            ],
            'end_date' => [
                'required',
                'date',
                'after:start_date'
            ],
            'is_active' => 'boolean'
        ], [
            'start_date.unique' => 'Bu tarih aralığında başka bir dönem bulunmaktadır.'
        ]);

        try {
            DB::beginTransaction();

            if ($validated['is_active']) {
                $institution->academicPeriods()->update(['is_active' => false]);
            }

            $academicPeriod = $institution->academicPeriods()->create($validated);

            DB::commit();

            return back()->with('success', 'Akademik dönem başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Akademik dönem oluşturulurken bir hata oluştu.');
        }
    }

    public function update(Request $request, Institution $institution, InstitutionAcademicPeriod $academicPeriod)
    {
        $validated = $request->validate([
            'start_date' => [
                'required',
                'date',
                Rule::unique('institution_academic_periods')
                    ->where('institution_id', $institution->id)
                    ->where(function ($query) use ($request) {
                        return $query->where(function ($q) use ($request) {
                            $q->where('start_date', '<=', $request->start_date)
                                ->where('end_date', '>=', $request->start_date);
                        })->orWhere(function ($q) use ($request) {
                            $q->where('start_date', '<=', $request->end_date)
                                ->where('end_date', '>=', $request->end_date);
                        });
                    })
                    ->ignore($academicPeriod->id)
            ],
            'end_date' => [
                'required',
                'date',
                'after:start_date'
            ],
            'is_active' => 'boolean'
        ], [
            'start_date.unique' => 'Bu tarih aralığında başka bir dönem bulunmaktadır.'
        ]);

        try {
            if($academicPeriod->schedules()->exists()){
                return back()->with('error', 'Düzenlemek istediğiniz dönemle bağlantılı ders programı bulunmaktadır.');
            }
            DB::beginTransaction();

            if ($validated['is_active'] && !$academicPeriod->is_active) {
                $institution->academicPeriods()
                    ->where('id', '!=', $academicPeriod->id)
                    ->update(['is_active' => false]);
            }

            $academicPeriod->update($validated);

            DB::commit();

            return back()->with('success', 'Akademik dönem başarıyla güncellendi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Akademik dönem güncellenirken bir hata oluştu.');
        }
    }

    public function destroy(Institution $institution, InstitutionAcademicPeriod $academicPeriod)
    {
        try {
            if($academicPeriod->schedules()->exists()){
                return back()->with('error', 'Silmek istediğiniz dönemle bağlantılı ders programı bulunmaktadır.');
            }
            DB::beginTransaction();

            $academicPeriod->delete();

            DB::commit();

            return back()->with('success', 'Akademik dönem başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Akademik dönem silinirken bir hata oluştu.');
        }
    }
} 