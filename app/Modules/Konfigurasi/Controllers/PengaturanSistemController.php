<?php

declare(strict_types=1);

namespace App\Modules\Konfigurasi\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Konfigurasi\Models\JenisDokumen;
use App\Modules\Konfigurasi\Models\Keahlian;
use App\Modules\Konfigurasi\Models\PengaturanSistem;
use App\Modules\Konfigurasi\Requests\SimpanJenisDokumenRequest;
use App\Modules\Konfigurasi\Requests\SimpanKategoriKeahlianRequest;
use App\Modules\Konfigurasi\Requests\SimpanKeahlianRequest;
use App\Modules\Konfigurasi\Requests\UpdatePengaturanSistemRequest;
use App\Modules\Konfigurasi\Requests\UpdateTingkatPengalamanRequest;
use App\Modules\Konfigurasi\Services\ConfigurationService;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Profil\Models\TingkatPengalaman;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanSistemController extends Controller
{
    public function __construct(
        private readonly ConfigurationService $configurationService
    ) {}

    public function index(): Response
    {
        return Inertia::render('admin/konfigurasi/index', [
            'pengaturan' => $this->configurationService->daftar()
                ->map(fn (PengaturanSistem $item): array => [
                    'kunci' => $item->kunci,
                    'nilai' => $item->nilai,
                    'tipe' => $item->tipe,
                    'deskripsi' => $item->deskripsi,
                ])
                ->all(),
            'tingkatPengalaman' => $this->configurationService->daftarTingkatUntukKonfigurasi(),
            'jenisDokumen' => $this->configurationService->daftarJenisDokumen(),
            'kategoriKeahlian' => $this->configurationService->daftarKategoriKeahlian(),
            'keahlian' => $this->configurationService->daftarKeahlian(),
        ]);
    }

    public function update(UpdatePengaturanSistemRequest $request, string $kunci): RedirectResponse
    {
        $this->configurationService->perbarui(
            $kunci,
            $request->validated('nilai'),
            $request->user()
        );

        return back()->with('success', 'Pengaturan berhasil diperbarui.');
    }

    public function updateTingkat(
        UpdateTingkatPengalamanRequest $request,
        TingkatPengalaman $tingkat
    ): RedirectResponse {
        $this->configurationService->perbaruiTingkat(
            $request->user(),
            $tingkat->id,
            $request->validated()
        );

        return back()->with('success', 'Tingkat pengalaman berhasil diperbarui.');
    }

    public function storeJenisDokumen(SimpanJenisDokumenRequest $request): RedirectResponse
    {
        $this->configurationService->buatJenisDokumen($request->user(), $request->validated());

        return back()->with('success', 'Jenis dokumen berhasil ditambahkan.');
    }

    public function updateJenisDokumen(
        SimpanJenisDokumenRequest $request,
        JenisDokumen $jenisDokumen
    ): RedirectResponse {
        $this->configurationService->perbaruiJenisDokumen(
            $request->user(),
            $jenisDokumen,
            $request->validated()
        );

        return back()->with('success', 'Jenis dokumen berhasil diperbarui.');
    }

    public function destroyJenisDokumen(JenisDokumen $jenisDokumen): RedirectResponse
    {
        $this->configurationService->hapusJenisDokumen(request()->user(), $jenisDokumen);

        return back()->with('success', 'Jenis dokumen berhasil dihapus.');
    }

    public function storeKategoriKeahlian(SimpanKategoriKeahlianRequest $request): RedirectResponse
    {
        $this->configurationService->buatKategoriKeahlian($request->user(), $request->validated());

        return back()->with('success', 'Kategori keahlian berhasil ditambahkan.');
    }

    public function updateKategoriKeahlian(
        SimpanKategoriKeahlianRequest $request,
        KategoriKeahlian $kategoriKeahlian
    ): RedirectResponse {
        $this->configurationService->perbaruiKategoriKeahlian(
            $request->user(),
            $kategoriKeahlian,
            $request->validated()
        );

        return back()->with('success', 'Kategori keahlian berhasil diperbarui.');
    }

    public function destroyKategoriKeahlian(KategoriKeahlian $kategoriKeahlian): RedirectResponse
    {
        $this->configurationService->hapusKategoriKeahlian(request()->user(), $kategoriKeahlian);

        return back()->with('success', 'Kategori keahlian berhasil dihapus.');
    }

    public function storeKeahlian(SimpanKeahlianRequest $request): RedirectResponse
    {
        $this->configurationService->buatKeahlian($request->user(), $request->validated());

        return back()->with('success', 'Keahlian berhasil ditambahkan.');
    }

    public function updateKeahlian(SimpanKeahlianRequest $request, Keahlian $keahlian): RedirectResponse
    {
        $this->configurationService->perbaruiKeahlian(
            $request->user(),
            $keahlian,
            $request->validated()
        );

        return back()->with('success', 'Keahlian berhasil diperbarui.');
    }

    public function destroyKeahlian(Keahlian $keahlian): RedirectResponse
    {
        $this->configurationService->hapusKeahlian(request()->user(), $keahlian);

        return back()->with('success', 'Keahlian berhasil dihapus.');
    }
}
