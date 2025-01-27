<?php

namespace App\Http\Controllers\Admin\Institution;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionLicense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;
use Inertia\Inertia;
use App\Services\NotificationService;

class LicenseController extends Controller
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->middleware(['auth', 'role:admin']);
        $this->notificationService = $notificationService;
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

            $license = $institution->licenses()->create([
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'is_active' => $request->boolean('is_active', true),
                'notes' => $request->notes
            ]);

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $institution->user->id,
                'Yeni Lisans Tanımlandı',
                sprintf(
                    '%s - %s tarihleri arasında geçerli lisans kurumunuza tanımlanmıştır%s.',
                    date('d.m.Y', strtotime($license->start_date)),
                    date('d.m.Y', strtotime($license->end_date)),
                    $license->is_active ? ' ve aktifleştirilmiştir' : ' (deaktif)'
                ),
                NotificationService::TYPE_INFO,
                ['license_id' => $license->id]
                // TODO: Route eklenecek
            );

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

            $changes = [];
            
            // Tarih değişikliklerini kontrol et
            if ($license->start_date != $request->start_date || $license->end_date != $request->end_date) {
                $changes[] = 'tarih aralığı';
            }

            // Aktiflik durumu değişikliğini kontrol et
            $willBeActive = $request->boolean('is_active');
            if ($license->is_active != $willBeActive) {
                $changes[] = $willBeActive ? 'aktifleştirilme' : 'deaktifleştirilme';
            }

            // Eğer lisans aktif yapılacaksa, önce diğer tüm lisansları pasif yap
            if ($willBeActive) {
                $institution->licenses()
                    ->where('id', '!=', $license->id)
                    ->update(['is_active' => false]);
            }

            // Sonra mevcut lisansı güncelle
            $license->update([
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'is_active' => $willBeActive,
                'notes' => $request->notes
            ]);

            // Değişiklik varsa bildirim gönder
            if (!empty($changes)) {
                $this->notificationService->send(
                    $institution->user->id,
                    'Lisans Güncellendi',
                    sprintf(
                        '%s - %s tarihleri arasında geçerli lisansınızda %s değişikliği yapılmıştır%s.',
                        date('d.m.Y', strtotime($license->start_date)),
                        date('d.m.Y', strtotime($license->end_date)),
                        implode(' ve ', $changes),
                        $license->is_active ? ' (aktif)' : ' (deaktif)'
                    ),
                    NotificationService::TYPE_INFO,
                    ['license_id' => $license->id]
                    // TODO: Route eklenecek
                );
            }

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
            DB::beginTransaction();

            // Lisans bilgilerini silmeden önce alalım
            $startDate = date('d.m.Y', strtotime($license->start_date));
            $endDate = date('d.m.Y', strtotime($license->end_date));
            $wasActive = $license->is_active;

            $license->delete();

            // Kuruma bildirim gönder
            $this->notificationService->send(
                $institution->user->id,
                'Lisans Silindi',
                sprintf(
                    '%s - %s tarihleri arasında geçerli lisansınız silinmiştir%s.',
                    $startDate,
                    $endDate,
                    $wasActive ? ' (aktif lisans)' : ''
                ),
                NotificationService::TYPE_INFO,
                ['institution_id' => $institution->id]
                // TODO: Route eklenecek
            );

            DB::commit();
            return back()->with('success', 'Lisans başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Lisans silinirken bir hata oluştu.');
        }
    }
} 