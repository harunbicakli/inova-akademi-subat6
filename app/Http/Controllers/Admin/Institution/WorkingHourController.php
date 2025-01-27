<?php

namespace App\Http\Controllers\Admin\Institution;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionWorkingDay;
use App\Models\InstitutionDaySlot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class WorkingHourController extends Controller
{
    /**
     * Çalışma saatleri yönetim sayfasını göster
     */
    public function index(Institution $institution)
    {
        $workingDays = $institution->workingDays()
            ->with(['slots' => function ($query) {
                $query->orderBy('start_time');
            }])
            ->orderBy('day_of_week')
            ->get();

        return Inertia::render('Admin/Institutions/WorkingHours/Index', [
            'institution' => $institution,
            'workingDays' => $workingDays,
            'dayNames' => InstitutionWorkingDay::$days,
            'slotTypes' => InstitutionDaySlot::$types,
        ]);
    }

    /**
     * Yeni çalışma günü ekle
     */
    public function storeDay(Request $request, Institution $institution)
    {
        $validated = $request->validate([
            'day_of_week' => 'required|integer|between:1,7',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'is_active' => 'boolean'
        ]);

        try {
            $workingDay = $institution->workingDays()->create($validated);
            return back()->with('success', 'Çalışma günü başarıyla eklendi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Çalışma günü eklenirken bir hata oluştu.');
        }
    }

    /**
     * Çalışma gününü güncelle
     */
    public function updateDay(Request $request, Institution $institution, InstitutionWorkingDay $day)
    {
        $validated = $request->validate([
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'is_active' => 'boolean',
        ]);

        try {
            $day->update($validated);
            return back()->with('success', 'Çalışma günü başarıyla güncellendi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Çalışma günü güncellenirken bir hata oluştu.');
        }
    }

    /**
     * Çalışma gününü sil
     */
    public function destroyDay(Institution $institution, InstitutionWorkingDay $day)
    {
        try {
            $day->delete();
            return back()->with('success', 'Çalışma günü başarıyla silindi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Çalışma günü silinirken bir hata oluştu.');
        }
    }

    /**
     * Gün içi slotları ekle
     */
    public function storeSlots(Request $request, Institution $institution, InstitutionWorkingDay $day)
    {
        $validated = $request->validate([
            'slots' => 'required|array',
            'slots.*.start_time' => 'required|date_format:H:i',
            'slots.*.end_time' => 'required|date_format:H:i|after:slots.*.start_time',
            'slots.*.type' => 'required|in:lesson,break',
            'slots.*.name' => 'nullable|string|max:255',
        ]);

        try {
            DB::beginTransaction();

            // Slot zamanlarının çakışma kontrolü
            foreach ($validated['slots'] as $newSlot) {
                $conflictingSlots = $day->slots()
                    ->where(function ($query) use ($newSlot) {
                        $query->where(function ($q) use ($newSlot) {
                            $q->where('start_time', '<=', $newSlot['start_time'])
                                ->where('end_time', '>', $newSlot['start_time']);
                        })->orWhere(function ($q) use ($newSlot) {
                            $q->where('start_time', '<', $newSlot['end_time'])
                                ->where('end_time', '>=', $newSlot['end_time']);
                        });
                    })->exists();

                if ($conflictingSlots) {
                    throw new \Exception('Slot zamanları çakışıyor.');
                }
            }

            // Slotları ekle
            foreach ($validated['slots'] as $slot) {
                $day->slots()->create($slot);
            }

            DB::commit();
            return back()->with('success', 'Slotlar başarıyla eklendi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Slot güncelle
     */
    public function updateSlot(Request $request, Institution $institution, InstitutionWorkingHourSlot $slot)
    {
        $validated = $request->validate([
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'type' => 'required|in:lesson,break',
            'name' => 'nullable|string|max:255',
            'is_active' => 'boolean'
        ]);

        $slot->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Slot başarıyla güncellendi'
        ]);
    }

    /**
     * Slot sil
     */
    public function destroySlot(Institution $institution, InstitutionDaySlot $slot)
    {
        try {
            $slot->delete();
            return back()->with('success', 'Slot başarıyla silindi.');
        } catch (\Exception $e) {
            return back()->with('error', 'Slot silinirken bir hata oluştu.');
        }
    }

    public function updateAllSlots(Request $request, Institution $institution, InstitutionWorkingDay $working_day)
    {
        $validated = $request->validate([
            'slots' => 'required|array',
            'slots.*.id' => 'required|exists:institution_day_slots,id',
            'slots.*.start_time' => 'required|date_format:H:i',
            'slots.*.end_time' => 'required|date_format:H:i',
            'slots.*.type' => 'required|in:lesson,break',
            'slots.*.name' => 'nullable|string|max:255',
        ]);

        // Tüm slotları güncelle
        DB::beginTransaction();
        try {
            foreach ($validated['slots'] as $slotData) {
                $slot = InstitutionDaySlot::findOrFail($slotData['id']);
                $slot->update($slotData);
            }
            DB::commit();

            return back()->with('success', 'Slotlar başarıyla güncellendi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Slotlar güncellenirken bir hata oluştu.');
               
        }
    }
}
