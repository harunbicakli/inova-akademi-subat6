<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TeacherController extends Controller
{
    public function index()
    {
        $teachers = Teacher::with('user')
            ->latest()
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name' => $teacher->user->name,
                    'email' => $teacher->user->email,
                    'phone' => $teacher->phone,
                    'address' => $teacher->address,
                    'is_mentor' => $teacher->is_mentor,
                    'capacity' => $teacher->capacity,
                    'branch' => $teacher->branch,
                    'is_active' => $teacher->is_active,
                    'created_at' => $teacher->created_at
                ];
            });

        return Inertia::render('Admin/Teachers/Index', [
            'teachers' => $teachers
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Teachers/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'phone' => 'required|string|max:255',
            'address' => 'required|string',
            'is_mentor' => 'boolean',
            'capacity' => 'required|integer|min:1',
            'branch' => 'required|string|max:255',
            'is_active' => 'boolean'
        ]);

        try {
            DB::beginTransaction();

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => User::ROLE_TEACHER
            ]);

            Teacher::create([
                'user_id' => $user->id,
                'phone' => $request->phone,
                'address' => $request->address,
                'is_mentor' => $request->is_mentor,
                'capacity' => $request->capacity,
                'branch' => $request->branch,
                'is_active' => $request->is_active
            ]);

            DB::commit();

            return redirect()->route('admin.teachers.index')
                ->with('success', 'Öğretmen başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function edit(Teacher $teacher)
    {
        $teacher->load('user');

        return Inertia::render('Admin/Teachers/Edit', [
            'teacher' => [
                'id' => $teacher->id,
                'name' => $teacher->user->name,
                'email' => $teacher->user->email,
                'phone' => $teacher->phone,
                'address' => $teacher->address,
                'is_mentor' => $teacher->is_mentor,
                'capacity' => $teacher->capacity,
                'branch' => $teacher->branch,
                'is_active' => $teacher->is_active
            ]
        ]);
    }

    public function update(Request $request, Teacher $teacher)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($teacher->user_id)],
            'password' => 'nullable|string|min:8',
            'phone' => 'required|string|max:255',
            'address' => 'required|string',
            'is_mentor' => 'boolean',
            'capacity' => 'required|integer|min:1',
            'branch' => 'required|string|max:255',
            'is_active' => 'boolean'
        ]);

        try {
            DB::beginTransaction();

            $user = $teacher->user;
            $user->update([
                'name' => $request->name,
                'email' => $request->email
            ]);

            if ($request->filled('password')) {
                $user->update([
                    'password' => Hash::make($request->password)
                ]);
            }

            $teacher->update([
                'phone' => $request->phone,
                'address' => $request->address,
                'is_mentor' => $request->is_mentor,
                'capacity' => $request->capacity,
                'branch' => $request->branch,
                'is_active' => $request->is_active
            ]);

            DB::commit();

            return redirect()->route('admin.teachers.index')
                ->with('success', 'Öğretmen başarıyla güncellendi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }

    public function destroy(Teacher $teacher)
    {
        try {
            DB::beginTransaction();

            $teacher->user->delete();
            $teacher->delete();

            DB::commit();

            return redirect()->route('admin.teachers.index')
                ->with('success', 'Öğretmen başarıyla silindi.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Bir hata oluştu: ' . $e->getMessage());
        }
    }
} 