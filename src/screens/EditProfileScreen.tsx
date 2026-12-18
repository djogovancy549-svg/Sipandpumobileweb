import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Home,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  Stethoscope,
  Trash2,
  User,
} from 'lucide-react';
import { UserProfile } from '../types/sipandu';
import { SecurityGuard } from '../utils/securityGuard';

async function compressAvatarImage(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Gagal membaca file gambar'));
      image.src = objectUrl;
    });

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas tidak didukung di browser ini');
    }

    const minDim = Math.min(img.width, img.height);
    const sx = (img.width - minDim) / 2;
    const sy = (img.height - minDim) / 2;
    ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

interface EditProfileScreenProps {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
  onNavigateBack: () => void;
  onNavigateHome: () => void;
  onShowToast: (msg: string) => void;
}

export const EditProfileScreen: React.FC<EditProfileScreenProps> = ({
  profile,
  onSaveProfile,
  onNavigateBack,
  onNavigateHome,
  onShowToast,
}) => {
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [nik, setNik] = useState(profile.nik);
  const [noBpjs, setNoBpjs] = useState(profile.noBpjs);
  const [address, setAddress] = useState(profile.address);
  const [gender, setGender] = useState(profile.gender);
  const [bloodType, setBloodType] = useState(profile.bloodType);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? '');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  const bloodTypes = ['A', 'B', 'AB', 'O', 'Tidak Tahu'];
  const genders = ['Laki-laki', 'Perempuan'];

  const initials =
    fullName
      .split(' ')
      .filter((p) => p.trim().length > 0)
      .slice(0, 2)
      .map((p) => p.trim().charAt(0).toUpperCase())
      .join('') || 'P';

  const isProfileFilled = fullName.trim().length > 0 && phone.trim().length > 0;

  const validateAndSave = () => {
    const cleanName = SecurityGuard.sanitizeText(fullName, 60).trim();
    const cleanPhone = SecurityGuard.sanitizeText(phone, 20).trim();
    const cleanEmail = SecurityGuard.sanitizeText(email, 80).trim();

    let hasError = false;
    if (cleanName.length < 3) {
      setNameError('Nama lengkap minimal 3 karakter');
      hasError = true;
    } else {
      setNameError(null);
    }

    if (cleanPhone.length < 9) {
      setPhoneError('Nomor kontak minimal 9 digit');
      hasError = true;
    } else {
      setPhoneError(null);
    }

    if (cleanEmail && (!cleanEmail.includes('@') || !cleanEmail.includes('.'))) {
      setEmailError('Format email tidak valid');
      hasError = true;
    } else {
      setEmailError(null);
    }

    if (hasError) return;

    const updated: UserProfile = {
      ...profile,
      fullName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      nik: SecurityGuard.sanitizeText(nik, 16).trim(),
      noBpjs: SecurityGuard.sanitizeText(noBpjs, 25).trim(),
      address: SecurityGuard.sanitizeText(address, 120).trim(),
      gender,
      bloodType,
      avatarUrl,
    };

    onSaveProfile(updated);
    onShowToast('Profil pasien berhasil disimpan!');
    onNavigateBack();
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onShowToast('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onShowToast('Ukuran foto maksimal 10 MB.');
      return;
    }

    setIsProcessingPhoto(true);
    try {
      const compressed = await compressAvatarImage(file);
      setAvatarUrl(compressed);
      onSaveProfile({
        ...profile,
        avatarUrl: compressed,
      });
      onShowToast('Foto profil berhasil diperbarui!');
    } catch {
      onShowToast('Gagal memproses foto profil. Coba gambar lain.');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    setAvatarUrl('');
    onSaveProfile({
      ...profile,
      avatarUrl: '',
    });
    onShowToast('Foto profil dihapus.');
  };

  return (
    <div
      data-testid="edit_profile_screen"
      className="mx-auto flex min-h-dvh w-full max-w-[840px] flex-col"
      style={{ backgroundColor: 'var(--md-background)' }}
    >
      {/* Top App Bar */}
      <header
        className="sticky top-0 z-20 flex h-16 items-center justify-between px-2 shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateBack}
            aria-label="Kembali"
            data-testid="btn_back_from_profile"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/5"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[16px] font-bold">Edit Profil Pasien</h1>
        </div>
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="Kembali ke Laman Depan"
          data-testid="btn_home_from_profile"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/5"
        >
          <Home className="h-5 w-5" style={{ color: 'var(--md-primary)' }} />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {/* Avatar Header Card */}
        <div
          className="flex flex-col items-center rounded-[20px] p-5 text-center shadow-sm"
          style={{ backgroundColor: 'var(--md-surface)' }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoFileChange}
            data-testid="input_profile_photo"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessingPhoto}
            aria-label="Ubah Foto Profil"
            data-testid="btn_edit_profile_photo"
            className="group relative rounded-full transition-transform active:scale-95 disabled:opacity-70"
          >
            <div
              className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full text-[26px] font-extrabold ring-2 ring-transparent transition-all group-hover:ring-[var(--md-primary)]"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-primary)',
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Foto Profil Pasien"
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div
              className="absolute bottom-0 right-0 flex h-[26px] w-[26px] items-center justify-center rounded-full text-white shadow transition-transform group-hover:scale-110"
              style={{ backgroundColor: 'var(--md-primary)' }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </div>
          </button>

          <div className="mt-2.5 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessingPhoto}
              data-testid="btn_upload_profile_photo"
              className="inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-[11px] font-semibold transition-colors hover:opacity-85"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-primary)',
              }}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{isProcessingPhoto ? 'Memproses...' : avatarUrl ? 'Ganti Foto' : 'Unggah Foto'}</span>
            </button>
            {avatarUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                data-testid="btn_remove_profile_photo"
                className="inline-flex items-center gap-1 rounded-[10px] bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 transition-colors hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <div
            className="mt-2.5 text-[16px] font-bold"
            style={{ color: 'var(--md-on-surface)' }}
          >
            {fullName.trim() || 'Profil Pasien Baru'}
          </div>
          <div
            className="text-[12px]"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            {email.trim() ||
              phone.trim() ||
              'Data diri masih kosong • Lengkapi sesuai kebutuhan'}
          </div>

          <span
            className="mt-2 inline-flex items-center gap-1 rounded-[20px] px-2.5 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: isProfileFilled
                ? '#ECFDF5'
                : 'var(--md-surface-variant)',
              color: isProfileFilled ? '#059669' : 'var(--md-on-surface-variant)',
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {isProfileFilled ? 'Profil Tersimpan' : 'Lengkapi Data Diri Anda'}
            </span>
          </span>
        </div>

        {/* Form Fields Card */}
        <div
          className="rounded-[20px] p-4 shadow-sm"
          style={{ backgroundColor: 'var(--md-surface)' }}
        >
          <div className="flex flex-col gap-3">
            <ProfileField
              icon={User}
              label="Nama Lengkap *"
              value={fullName}
              onChange={setFullName}
              error={nameError}
              testId="input_profile_name"
            />
            <ProfileField
              icon={Phone}
              label="Nomor HP / WhatsApp *"
              value={phone}
              onChange={setPhone}
              error={phoneError}
              type="tel"
              testId="input_profile_phone"
            />
            <ProfileField
              icon={Mail}
              label="Email"
              value={email}
              onChange={setEmail}
              error={emailError}
              type="email"
              testId="input_profile_email"
            />
            <ProfileField
              icon={BadgeCheck}
              label="NIK / No. KTP (16 Digit)"
              value={nik}
              onChange={(val) => {
                if (val.length <= 16) setNik(val);
              }}
              testId="input_profile_nik"
            />
            <ProfileField
              icon={Stethoscope}
              label="No. Kartu BPJS Kesehatan"
              value={noBpjs}
              onChange={setNoBpjs}
              testId="input_profile_bpjs"
            />
            <ProfileField
              icon={MapPin}
              label="Alamat / Domisili di Kabupaten Nagekeo"
              value={address}
              onChange={setAddress}
              multiline
              testId="input_profile_address"
            />

            {/* Jenis Kelamin */}
            <div>
              <div className="mb-1.5 text-[12px] font-bold text-[#334155] dark:text-[var(--md-on-surface)]">
                Jenis Kelamin
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {genders.map((g) => {
                  const isSelected = gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className="rounded-[10px] py-2.5 text-center text-[14px] transition-colors"
                      style={{
                        backgroundColor: isSelected ? 'var(--md-primary)' : '#F1F5F9',
                        color: isSelected ? '#FFFFFF' : '#334155',
                        fontWeight: isSelected ? 700 : 400,
                      }}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Golongan Darah */}
            <div>
              <div className="mb-1.5 text-[12px] font-bold text-[#334155] dark:text-[var(--md-on-surface)]">
                Golongan Darah
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {bloodTypes.map((bt) => {
                  const isSelected = bloodType === bt;
                  return (
                    <button
                      key={bt}
                      type="button"
                      onClick={() => setBloodType(bt)}
                      className="rounded-[8px] py-2 text-center text-[11px] transition-colors"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--md-primary-container)'
                          : '#F1F5F9',
                        color: isSelected ? 'var(--md-primary)' : '#64748B',
                        border: isSelected ? '1px solid var(--md-primary)' : '1px solid transparent',
                        fontWeight: isSelected ? 700 : 400,
                      }}
                    >
                      {bt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div
        className="sticky bottom-0 z-20 grid grid-cols-3 gap-3 p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <button
          type="button"
          onClick={onNavigateBack}
          className="col-span-1 h-12 rounded-[14px] border text-[13px] font-semibold"
          style={{
            borderColor: 'var(--md-outline-variant)',
            color: 'var(--md-on-surface)',
          }}
        >
          Batal
        </button>
        <button
          type="button"
          onClick={validateAndSave}
          data-testid="btn_save_profile"
          className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-[14px] text-[13px] font-bold text-white"
          style={{ backgroundColor: 'var(--md-primary)' }}
        >
          <Save className="h-[18px] w-[18px]" />
          <span>Simpan Profil Pasien</span>
        </button>
      </div>
    </div>
  );
};

const ProfileField: React.FC<{
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  value: string;
  onChange: (val: string) => void;
  error?: string | null;
  type?: string;
  multiline?: boolean;
  testId?: string;
}> = ({
  icon: Icon,
  label,
  value,
  onChange,
  error,
  type = 'text',
  multiline = false,
  testId,
}) => (
  <div>
    <label
      className="mb-1 block text-[11px] font-semibold"
      style={{ color: 'var(--md-on-surface-variant)' }}
    >
      {label}
    </label>
    <div className="relative">
      <Icon
        className="pointer-events-none absolute left-3 top-3.5 h-4 w-4"
        style={{ color: 'var(--md-primary)' }}
      />
      {multiline ? (
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          data-testid={testId}
          className="w-full rounded-[12px] border py-2.5 pl-10 pr-3.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
          style={{
            backgroundColor: 'var(--md-surface)',
            borderColor: error ? 'var(--md-error)' : 'var(--md-outline-variant)',
            color: 'var(--md-on-surface)',
          }}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          data-testid={testId}
          className="w-full rounded-[12px] border py-2.5 pl-10 pr-3.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
          style={{
            backgroundColor: 'var(--md-surface)',
            borderColor: error ? 'var(--md-error)' : 'var(--md-outline-variant)',
            color: 'var(--md-on-surface)',
          }}
        />
      )}
    </div>
    {error && (
      <p className="mt-1 text-[11px]" style={{ color: 'var(--md-error)' }}>
        {error}
      </p>
    )}
  </div>
);
