<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    private $validationMessages = [
        'name.required' => 'Ad Soyad alanı zorunludur.',
        'name.string' => 'Ad Soyad alanı metin olmalıdır.',
        'name.max' => 'Ad Soyad alanı en fazla :max karakter olmalıdır.',
        'email.required' => 'E-posta alanı zorunludur.',
        'email.email' => 'Geçerli bir e-posta adresi giriniz.',
        'email.unique' => 'Bu e-posta adresi zaten kullanılıyor.',
        'password.required' => 'Şifre alanı zorunludur.',
        'password.confirmed' => 'Şifre tekrarı eşleşmiyor.'
    ];

    public function __construct()
    {
        $this->middleware(['auth', 'role:admin']);
    }

    public function index()
    {
        try {
            $admins = User::role('admin')
                ->select('id', 'name', 'email', 'created_at')
                ->orderBy('created_at', 'desc')
                ->get();

            return Inertia::render('Admin/Admins/Index', [
                'admins' => $admins
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Yöneticiler listelenirken bir hata oluştu.');
        }
    }

    public function create()
    {
        try {
            return Inertia::render('Admin/Admins/Create');
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu.');
        }
    }

    public function store(Request $request)
    {
        DB::beginTransaction();
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email',
                'password' => ['required', 'confirmed', Password::defaults()]
            ], $this->validationMessages);

            $admin = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password'])
            ]);

            $admin->assignRole('admin');

            DB::commit();
            return redirect()->route('admin.admins.index')->with('success', 'Yönetici başarıyla oluşturuldu.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Yönetici oluşturulurken bir hata oluştu.');
        }
    }

    public function edit(User $admin)
    {
        try {
            if (!$admin->hasRole('admin')) {
                return redirect()->route('admin.admins.index')->with('error', 'Yönetici bulunamadı.');
            }

            return Inertia::render('Admin/Admins/Edit', [
                'admin' => $admin->only('id', 'name', 'email')
            ]);
        } catch (\Exception $e) {
            return back()->with('error', 'Sayfa yüklenirken bir hata oluştu.' . $e->getMessage());
        }
    }

    public function update(Request $request, User $admin)
    {
        DB::beginTransaction();
        try {
            if (!$admin->hasRole('admin')) {
                return redirect()->route('admin.admins.index')->with('error', 'Yönetici bulunamadı.');
            }

            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email,' . $admin->id,
                'password' => $request->password ? ['confirmed', Password::defaults()] : ''
            ], $this->validationMessages);

            $updateData = [
                'name' => $validated['name'],
                'email' => $validated['email']
            ];

            if ($request->password) {
                $updateData['password'] = Hash::make($validated['password']);
            }

            $admin->update($updateData);

            DB::commit();
            return redirect()->route('admin.admins.index')->with('success', 'Yönetici başarıyla güncellendi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Yönetici güncellenirken bir hata oluştu.');
        }
    }

    public function destroy(User $admin)
    {
        DB::beginTransaction();
        try {
            if (!$admin->hasRole('admin')) {
                return redirect()->route('admin.admins.index')->with('error', 'Yönetici bulunamadı.');
            }

            $admin->delete();

            DB::commit();
            return redirect()->route('admin.admins.index')->with('success', 'Yönetici başarıyla silindi.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Yönetici silinirken bir hata oluştu.');
        }
    }
}
