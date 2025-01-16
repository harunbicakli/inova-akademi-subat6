<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\Institution;
use App\Models\Teacher;
use App\Models\User;
use App\Providers\RouteServiceProvider;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $user = Auth::user();
        
        // Eğer kurum yetkilisi ise lisans kontrolü yap
        if ($user->role === User::ROLE_INSTITUTION_MANAGER) {
            $institution = Institution::where('user_id', $user->id)->first();
            
            if (!$institution) {
                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();
                
                return redirect()->route('login')
                    ->withErrors(['error' => 'Kurumunuz bulunamadı. Lütfen sistem yöneticisi ile iletişime geçiniz.']);
            }

            if(!$institution->is_active){
                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                $this->notificationService->sendInstitutionInactive($institution->name, [
                    'institution_id' => $institution->id,
                    'user_id' => $user->id,
                    'email' => $user->email
                ]);

                return redirect()->route('login')
                    ->withErrors(['error' => 'Kurumunuz aktif değildir. Lütfen kurum yöneticiniz ile iletişime geçiniz.']);
            }

            if (!$institution->hasValidLicense()) {
                $this->notificationService->sendLicenseWarning($institution->name, $user->email, [
                    'institution_id' => $institution->id,
                    'user_id' => $user->id,
                    'email' => $user->email
                ]);

                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()->route('login')
                    ->withErrors(['error' => 'Aktif lisansınız bulunmamaktadır. Lütfen kurum yöneticiniz ile iletişime geçiniz.']);
            }
        } elseif($user->role == User::ROLE_TEACHER) {
            $teacher = Teacher::where('user_id', $user->id)->first();
            if(!$teacher){
                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();
                return redirect()->route('login')
                    ->withErrors(['error' => 'Hesabınız bulunamadı. Lütfen sistem yöneticiniz ile iletişime geçiniz.']);
            }
            if(!$teacher->is_active){
                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                $this->notificationService->sendTeacherInactive($teacher->name, $user->email, [
                    'teacher_id' => $teacher->id,
                    'user_id' => $user->id,
                    'email' => $user->email
                ]);

                return redirect()->route('login')
                    ->withErrors(['error' => 'Hesabınız aktif değildir. Lütfen kurum yöneticiniz ile iletişime geçiniz.']);
            }
        }

        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
