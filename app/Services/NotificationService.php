<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;

class NotificationService
{
    /**
     * Bildirim türleri
     */
    const TYPE_INFO = 'info';
    const TYPE_WARNING = 'warning';
    const TYPE_ERROR = 'error';
    const TYPE_SUCCESS = 'success';
    const TYPE_SYSTEM = 'system';

    /**
     * Yönlendirme türleri
     */
    const ROUTE_TYPE_INTERNAL = 'internal';
    const ROUTE_TYPE_EXTERNAL = 'external';

    /**
     * Bildirim oluştur
     *
     * @param int|array $userIds Tek bir kullanıcı ID'si veya ID dizisi
     * @param string $title Bildirim başlığı
     * @param string $message Bildirim mesajı
     * @param string $type Bildirim türü
     * @param array $data Ek veriler
     * @param array|null $route Yönlendirme bilgisi [type => 'internal|external', value => 'route.name|url', params => []]
     * @return void
     */
    public function send($userIds, string $title, string $message, string $type = self::TYPE_INFO, array $data = [], ?array $route = null)
    {
        // Tek ID'yi diziye çevir
        $userIds = is_array($userIds) ? $userIds : [$userIds];

        // Route bilgisini yapılandır
        $routeData = null;
        if ($route) {
            $routeData = [
                'type' => $route['type'] ?? self::ROUTE_TYPE_INTERNAL,
                'value' => $route['value'] ?? null,
                'params' => $route['params'] ?? []
            ];
        }

        // Veriyi yapılandır
        $notificationData = array_merge($data, [
            'route' => $routeData
        ]);

        // Her kullanıcı için bildirim oluştur
        foreach ($userIds as $userId) {
            Notification::create([
                'user_id' => $userId,
                'title' => $title,
                'message' => $message,
                'type' => $type,
                'data' => $notificationData,
                'read' => false
            ]);
        }
    }

    /**
     * Tüm adminlere bildirim gönder
     */
    public function sendToAdmins(string $title, string $message, string $type = self::TYPE_INFO, array $data = [], ?array $route = null)
    {
        $adminIds = User::where('role', User::ROLE_ADMIN)->pluck('id')->toArray();
        $this->send($adminIds, $title, $message, $type, $data, $route);
    }

    /**
     * Kurum lisansı uyarı bildirimi
     */
    public function sendLicenseWarning(string $institutionName, string $userEmail, array $data)
    {
        $this->sendToAdmins(
            'Kurum Lisansı Bulunamadı',
            "{$institutionName} ({$userEmail}) kurumu lisansı bulunamadı. " . date('d.m.Y H:i:s') . " saatinde başarısız giriş denemesi yapıldı.",
            self::TYPE_WARNING,
            $data,
            [
                'type' => self::ROUTE_TYPE_INTERNAL,
                'value' => 'admin.institutions.show',
                'params' => ['institution' => $data['institution_id']]
            ]
        );
    }

    /**
     * Kurum deaktif bildirimi
     */
    public function sendInstitutionInactive(string $institutionName, array $data)
    {
        $this->sendToAdmins(
            'Kurum Deaktif',
            "{$institutionName} kurumu deaktif. " . date('d.m.Y H:i:s') . " saatinde başarısız giriş denemesi yapıldı.",
            self::TYPE_WARNING,
            $data,
            [
                'type' => self::ROUTE_TYPE_INTERNAL,
                'value' => 'admin.institutions.show',
                'params' => ['institution' => $data['institution_id']]
            ]
        );
    }

    /**
     * Öğretmen deaktif bildirimi
     */
    public function sendTeacherInactive(string $teacherName, string $userEmail, array $data)
    {
        $this->sendToAdmins(
            'Öğretmen Hesabı Aktif Değildir',
            "{$teacherName} ({$userEmail}) öğretmen hesabı aktif değildir. " . date('d.m.Y H:i:s') . " saatinde başarısız giriş denemesi yapıldı.",
            self::TYPE_WARNING,
            $data,
            [
                'type' => self::ROUTE_TYPE_INTERNAL,
                'value' => 'admin.teachers.show',
                'params' => ['teacher' => $data['teacher_id']]
            ]
        );
    }
} 