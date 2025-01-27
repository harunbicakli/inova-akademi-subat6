<?php

namespace App\Http\Controllers\Admin\Institution;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\InstitutionSpecialDay;
use App\Helpers\GoogleCalendarHelper;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
class SpecialDayController extends Controller
{
    /**
     * Özel günleri listele
     */
    public function index(Institution $institution)
    {
        $specialDays = $institution->specialDays()
            ->orderBy('date', 'asc')
            ->get();

        return Inertia::render('Admin/Institutions/SpecialDays/Index', [
            'institution' => $institution,
            'specialDays' => $specialDays
        ]);
    }

    /**
     * Yeni özel gün ekle
     */
    public function store(Request $request, Institution $institution)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'date' => 'required|date',
            'is_holiday' => 'boolean',
            'is_active' => 'boolean'
        ]);

        $institution->specialDays()->create([
            ...$validated,
            'source' => InstitutionSpecialDay::SOURCE_MANUAL
        ]);

        return redirect()->back()->with('success', 'Özel gün başarıyla eklendi.');
    }

    /**
     * Özel günü güncelle
     */
    public function update(Request $request, Institution $institution, InstitutionSpecialDay $specialDay)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'date' => 'required|date',
            'is_holiday' => 'boolean',
            'is_active' => 'boolean'
        ]);

        $specialDay->update($validated);

        return redirect()->back()->with('success', 'Özel gün başarıyla güncellendi.');
    }

    /**
     * Özel günü sil
     */
    public function destroy(Institution $institution, InstitutionSpecialDay $specialDay)
    {
        $specialDay->delete();

        return redirect()->back()->with('success', 'Özel gün başarıyla silindi.');
    }

    /**
     * Google Calendar'dan tatil günlerini içe aktar
     */
    public function importHolidays(Request $request, Institution $institution)
    {
        $validated = $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date'
        ]);
        $randomStringForUnique = Str::random(10);
        $startDate = Carbon::parse($validated['start_date']);
        $endDate = Carbon::parse($validated['end_date']);

        $holidays = GoogleCalendarHelper::getHolidays($startDate, $endDate);

        $imported = 0;
        foreach ($holidays as $holiday) {
            // Aynı tarihte kayıt varsa atla
            if ($institution->specialDays()->where('date', $holiday['date'])->exists()) {
                continue;
            }

            $institution->specialDays()->create([
                'title' => $holiday['title'],
                'description' => $holiday['description'],
                'date' => $holiday['date'],
                'is_holiday' => true,
                'is_active' => true,
                'source' => InstitutionSpecialDay::SOURCE_GOOGLE_CALENDAR,
                'google_calendar_event_id' => $holiday['google_calendar_event_id'] . $randomStringForUnique,
                'metadata' => $holiday['metadata']
            ]);

            $imported++;
        }

        if ($imported === 0) {
            return redirect()->back()->with('error', 'Seçilen tarih aralığında içe aktarılacak tatil günü bulunamadı.');
        }

        $message = "{$imported} tatil günü başarıyla içe aktarıldı.";
        if ($holidays->count() > $imported) {
            $message .= " " . ($holidays->count() - $imported) . " tatil günü zaten mevcut olduğu için atlandı.";
        }

        return redirect()->back()->with('success', $message);
    }

    public function bulkDestroy(Request $request, Institution $institution)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required|exists:institution_special_days,id'
        ]);

        $specialDays = $institution->specialDays()->whereIn('id', $request->ids)->get();
        
        foreach ($specialDays as $specialDay) {
            $specialDay->delete();
        }

        return redirect()->back()->with('success', 'Seçili özel günler başarıyla silindi.');
    }

    public function bulkToggleActive(Request $request, Institution $institution)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required|exists:institution_special_days,id',
            'is_active' => 'required|boolean'
        ]);

        $institution->specialDays()
            ->whereIn('id', $request->ids)
            ->update(['is_active' => $request->is_active]);

        return redirect()->back()->with('success', 'Seçili özel günlerin durumu başarıyla güncellendi.');
    }

    public function bulkToggleHoliday(Request $request, Institution $institution)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required|exists:institution_special_days,id',
            'is_holiday' => 'required|boolean'
        ]);

        $institution->specialDays()
            ->whereIn('id', $request->ids)
            ->update(['is_holiday' => $request->is_holiday]);

        return redirect()->back()->with('success', 'Seçili özel günlerin tatil durumu başarıyla güncellendi.');
    }
} 