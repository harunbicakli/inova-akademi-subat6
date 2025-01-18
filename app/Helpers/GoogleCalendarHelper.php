<?php

namespace App\Helpers;

use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Collection;

class GoogleCalendarHelper
{
    private const CALENDAR_ID = 'tr.turkish#holiday@group.v.calendar.google.com';
    private const API_KEY = 'AIzaSyCX6oAfOTyOVk7t70rS7Q2gZUBMV6z7wyU';
    private const BASE_URL = 'https://www.googleapis.com/calendar/v3/calendars/';

    /**
     * Belirli tarih aralığındaki tatil günlerini getirir
     */
    public static function getHolidays(Carbon $startDate, Carbon $endDate): Collection
    {
        $calendarId = self::CALENDAR_ID;
        $params = [
            'key' => self::API_KEY,
            'timeMin' => $startDate->setTime(0, 0, 0)->toRfc3339String(),
            'timeMax' => $endDate->setTime(23, 59, 59)->toRfc3339String(),
            'singleEvents' => 'true',
            'orderBy' => 'startTime',
            'maxResults' => '250',
            'timeZone' => 'Europe/Istanbul'
        ];

        $url = self::BASE_URL . rawurlencode($calendarId) . '/events?' . http_build_query($params);
        
        try {
            $response = Http::get($url);

            if (!$response->successful()) {
                \Log::error('Google Calendar API Error', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                    'url' => $url,
                    'params' => $params
                ]);
                return collect();
            }

            $events = $response->json('items', []);
            \Log::info('Google Calendar API Response', [
                'events_count' => count($events),
                'start_date' => $startDate->toRfc3339String(),
                'end_date' => $endDate->toRfc3339String(),
                'timezone' => $startDate->timezone->getName(),
                'raw_response' => $response->json()
            ]);

            return collect($events)
                ->filter(function ($event) {
                    return isset($event['start']['date']) || isset($event['start']['dateTime']);
                })
                ->map(function ($event) {
                    $date = $event['start']['date'] ?? Carbon::parse($event['start']['dateTime'])->format('Y-m-d');
                    $description = $event['description'] ?? '';
                    
                    $description = str_replace('(kesin değil)', '', $description);
                    $description = trim($description);
                    
                    $title = $event['summary'] ?? '';
                    $title = str_replace('(kesin değil)', '', $title);  
                    $title = trim($title);

                    return [
                        'title' => $title,
                        'description' => $description,
                        'date' => $date,
                        'google_calendar_event_id' => $event['id'],
                        'metadata' => [
                            'html_link' => $event['htmlLink'] ?? null,
                            'creator' => $event['creator'] ?? null,
                            'created' => $event['created'] ?? null,
                            'updated' => $event['updated'] ?? null
                        ]
                    ];
                });
        } catch (\Exception $e) {
            \Log::error('Google Calendar API Exception', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return collect();
        }
    }

    /**
     * Belirli bir tarihteki tatil gününü getirir
     */
    public static function getHolidayByDate(Carbon $date): ?array
    {
        $holidays = self::getHolidays($date, $date);
        return $holidays->first();
    }

    /**
     * Belirli bir tarih tatil günü mü kontrol eder
     */
    public static function isHoliday(Carbon $date): bool
    {
        return self::getHolidayByDate($date) !== null;
    }
} 