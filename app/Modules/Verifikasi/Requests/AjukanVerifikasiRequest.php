<?php

declare(strict_types=1);

namespace App\Modules\Verifikasi\Requests;

use App\Modules\Verifikasi\Enums\JalurVerifikasi;
use App\Modules\Verifikasi\Enums\StatusPengajuan;
use App\Modules\Verifikasi\Models\PengajuanVerifikasi;
use App\Modules\Verifikasi\Services\VerifikasiService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class AjukanVerifikasiRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isFreelancer() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $rules = [
            'jalur' => ['required', 'string', Rule::enum(JalurVerifikasi::class)],
            'dokumen' => ['required', 'array', 'min:1'],
            'dokumen.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ];

        $jalur = $this->input('jalur');

        if (is_string($jalur) && JalurVerifikasi::tryFrom($jalur) !== null) {
            $aturan = app(VerifikasiService::class)->wajibDokumen($jalur);

            foreach ($aturan['wajib'] as $jenisId) {
                $rules["dokumen.{$jenisId}"] = ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'];
            }
        }

        return $rules;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'jalur.required' => 'Pilih jalur verifikasi terlebih dahulu.',
            'jalur.enum' => 'Jalur verifikasi harus akademik atau profesional.',
            'dokumen.required' => 'Unggah minimal satu dokumen persyaratan.',
            'dokumen.array' => 'Format dokumen tidak valid.',
            'dokumen.min' => 'Unggah minimal satu dokumen persyaratan.',
            'dokumen.*.file' => 'Setiap dokumen harus berupa berkas.',
            'dokumen.*.mimes' => 'Format dokumen harus PDF, JPG, JPEG, atau PNG.',
            'dokumen.*.max' => 'Ukuran dokumen maksimal 5 MB.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $jalur = $this->input('jalur');

            if (! is_string($jalur) || JalurVerifikasi::tryFrom($jalur) === null) {
                return;
            }

            $aturan = app(VerifikasiService::class)->wajibDokumen($jalur);
            $berkas = $this->file('dokumen', []);

            if (! is_array($berkas)) {
                return;
            }

            foreach (array_keys($berkas) as $jenisId) {
                if (! in_array((int) $jenisId, $aturan['diizinkan'], true)) {
                    $validator->errors()->add(
                        'dokumen',
                        'Terdapat jenis dokumen yang tidak berlaku untuk jalur yang dipilih.'
                    );

                    return;
                }
            }

            foreach ($aturan['kelompok'] as $namaKelompok => $ids) {
                $ada = false;

                foreach ($ids as $jenisId) {
                    if ($this->hasFile("dokumen.{$jenisId}")) {
                        $ada = true;
                        break;
                    }
                }

                if (! $ada) {
                    $validator->errors()->add(
                        'dokumen',
                        "Minimal satu dokumen dari kelompok {$namaKelompok} wajib diunggah."
                    );
                }
            }

            $profile = $this->user()?->freelancerProfile;

            if ($profile !== null && PengajuanVerifikasi::query()
                ->where('freelancer_profile_id', $profile->id)
                ->where('status', StatusPengajuan::PENDING)
                ->exists()) {
                $validator->errors()->add(
                    'jalur',
                    'Anda masih memiliki pengajuan yang sedang diproses. Batalkan dulu pengajuan aktif sebelum mengajukan ulang.'
                );
            }
        });
    }
}
