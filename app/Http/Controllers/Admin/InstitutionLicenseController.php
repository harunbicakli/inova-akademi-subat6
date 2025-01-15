<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionLicense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;
use Inertia\Inertia;

class InstitutionLicenseController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'role:admin']);
    }

    public function index(Institution $institution): Response
    {
        return Inertia::render('Admin/Institutions/Licenses/Index', [
            'institution' => $institution->load('user'),
            'licenses' => $institution->licenses()->latest()->get()
        ]);
    }

    public function store(Request $request, Institution $institution)
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'notes' => 'nullable|string'
        ]);

        try {
            DB::beginTransaction();

            // Eğer yeni lisans aktif olacaksa, diğer tüm lisansları pasif yap
            if ($request->boolean('is_active')) {
                $institution->licenses()->update(['is_active' => false]);
            }

            $institution->licenses()->create([
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'is_active' => $request->boolean('is_active', true),
                'notes' => $request->notes
            ]);

            DB::commit();

            return back()->with('success', 'Lisans başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Lisans oluşturulurken bir hata oluştu.');
        }
    }

    public function update(Request $request, Institution $institution, InstitutionLicense $license)
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'notes' => 'nullable|string'
        ]);

        try {
            DB::beginTransaction();

            // Eğer lisans aktif yapılacaksa, önce diğer tüm lisansları pasif yap
            if ($request->boolean('is_active')) {
                $institution->licenses()
                    ->where('id', '!=', $license->id)
                    ->update(['is_active' => false]);
            }

            // Sonra mevcut lisansı güncelle
            $license->update([
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'is_active' => $request->boolean('is_active'),
                'notes' => $request->notes
            ]);

            DB::commit();

            return back()->with('success', 'Lisans başarıyla güncellendi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Lisans güncellenirken bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Institution $institution, InstitutionLicense $license)
    {
        try {
            $license->delete();
            return back()->with('success', 'Lisans başarıyla silindi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Lisans silinirken bir hata oluştu.');
        }
    }
} 