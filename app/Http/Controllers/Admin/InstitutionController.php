<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\InstitutionRequest;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class InstitutionController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'role:admin']);
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Institutions/Index', [
            'institutions' => Inertia::defer(fn () => Institution::with('user')->get())
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Institutions/Create');
    }

    public function store(InstitutionRequest $request)
    {
        try {
            DB::beginTransaction();

            // Kullanıcı oluştur
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => User::ROLE_INSTITUTION_MANAGER
            ]);

            // Kurum oluştur
            $institution = Institution::create(array_merge(
                $request->validated(),
                ['user_id' => $user->id]
            ));

            DB::commit();

            return redirect()->route('admin.institutions.index')
                ->with('success', 'Kurum başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Kurum oluşturulurken bir hata oluştu.');
        }
    }

    public function edit(Institution $institution): Response
    {
        return Inertia::render('Admin/Institutions/Edit', [
            'institution' => $institution->load('user')
        ]);
    }

    public function update(InstitutionRequest $request, Institution $institution)
    {
        try {
            DB::beginTransaction();

            // Kurum bilgilerini güncelle
            $institution->update($request->validated());

            // Kullanıcı bilgilerini güncelle
            $institution->user->update([
                'name' => $request->name,
                'email' => $request->email
            ]);

            // Şifre değişikliği varsa
            if ($request->filled('password')) {
                $institution->user->update([
                    'password' => Hash::make($request->password)
                ]);
            }

            DB::commit();

            return redirect()->route('admin.institutions.index')
                ->with('success', 'Kurum başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Kurum güncellenirken bir hata oluştu.');
        }
    }

    public function destroy(Institution $institution)
    {
        try {
            DB::beginTransaction();

            // Önce kurumu sil
            $institution->delete();
            
            // Sonra kullanıcıyı sil
            $institution->user->delete();

            DB::commit();

            return redirect()->route('admin.institutions.index')
                ->with('success', 'Kurum başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Kurum silinirken bir hata oluştu.');
        }
    }
} 