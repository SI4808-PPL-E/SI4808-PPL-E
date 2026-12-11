<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Enums\StatusAkun;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Handle an incoming registration request.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                'unique:'.User::class,
            ],

            'role' => [
                'required',
                Rule::in([
                    Role::KLIEN->value,
                    Role::FREELANCER->value,
                ]),
            ],

            'nama_organisasi' => [
                'required_if:role,'.Role::KLIEN->value,
                'nullable',
                'string',
                'max:255',
            ],

            'password' => [
                'required',
                'confirmed',
                Rules\Password::defaults(),
            ],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email sudah terdaftar dalam sistem.',
            'role.required' => 'Pilihan peran wajib dipilih.',
            'nama_organisasi.required_if' => 'Nama organisasi wajib diisi untuk akun Klien.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        $user = DB::transaction(function () use ($validated): User {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => $validated['role'],
                'status' => StatusAkun::AKTIF,
            ]);

            if ($validated['role'] === Role::KLIEN->value) {
                $user->klienProfile()->create([
                    'nama_organisasi' => $validated['nama_organisasi'],
                    'jenis' => null,
                    'alamat' => null,
                ]);
            }

            if ($validated['role'] === Role::FREELANCER->value) {
                $freelancerProfile = $user->freelancerProfile()->create([
                    'status_verifikasi' => 'Belum Terverifikasi',
                    'total_bulan_pengalaman' => 0,
                ]);

                // Kontrak K07 (docs/modul-1.md & docs/modul-6.md): dompet virtual saldo 0 dibuat atomik saat registrasi jika tabel dompet sudah tersedia.
                if (Schema::hasTable('dompet')) {
                    DB::table('dompet')->insertOrIgnore([
                        'freelancer_profile_id' => $freelancerProfile->id,
                        'saldo' => 0,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            return $user;
        });

        event(new Registered($user));

        return to_route('login')->with(
            'status',
            'Registrasi berhasil. Silakan login menggunakan akun Anda.'
        );
    }
}
