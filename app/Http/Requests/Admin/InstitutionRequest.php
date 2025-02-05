<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class InstitutionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required', 
                'email', 
                'max:255', 
                Rule::unique('users')->ignore(optional($this->institution)->user_id)
            ],
            'phone' => ['required', 'string', 'max:20'],
            'address' => ['required', 'string', 'max:500'],
            'tax_number' => ['nullable', 'string', 'max:20'],
            'tax_office' => ['nullable', 'string', 'max:255'],
            'website' => ['nullable', 'url', 'max:255'], 
            'is_active' => ['boolean']
        ];

        // Sadece yeni kayıt oluşturulurken şifre zorunlu
        if ($this->isMethod('post')) {
            $rules['password'] = ['required', Password::defaults()];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Kurum adı zorunludur.',
            'name.max' => 'Kurum adı en fazla 255 karakter olabilir.',
            'email.required' => 'E-posta adresi zorunludur.',
            'email.email' => 'Geçerli bir e-posta adresi giriniz.',
            'email.unique' => 'Bu e-posta adresi zaten kullanılıyor.',
            'phone.required' => 'Telefon numarası zorunludur.',
            'phone.max' => 'Telefon numarası en fazla 20 karakter olabilir.',
            'address.required' => 'Adres zorunludur.',
            'address.max' => 'Adres en fazla 500 karakter olabilir.',
            'tax_number.max' => 'Vergi numarası en fazla 20 karakter olabilir.',
            'tax_office.max' => 'Vergi dairesi en fazla 255 karakter olabilir.',
            'website.url' => 'Geçerli bir website adresi giriniz.',
            'website.max' => 'Website adresi en fazla 255 karakter olabilir.',
            'password.required' => 'Şifre zorunludur.',
            'password.min' => 'Şifre en az 8 karakter olmalıdır.',
        ];
    }
} 