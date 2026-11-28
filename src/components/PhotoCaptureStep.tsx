import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { DEMO_PROFILES } from '../data/demoProfiles';
import type { DemoProfileId } from '../types/skincare';
import { DemoFaceIllustration } from './DemoFaceIllustration';

interface PhotoCaptureStepProps {
  onBack: () => void;
  onCaptureImage: (source: 'camera' | 'upload', imageDataUrl: string) => void;
  onSelectDemoProfile: (profileId: DemoProfileId) => void;
}

const PHOTO_GUIDELINES = [
  {
    title: 'Cahaya alami, menghadap jendela',
    detail: 'Hindari lampu terlalu kuning atau membelakangi cahaya agar warna kulit terbaca akurat.',
  },
  {
    title: 'Tanpa makeup dan kacamata',
    detail: 'Lepas kacamata dan pastikan wajah bersih supaya tekstur pori serta kemerahan terlihat jelas.',
  },
  {
    title: 'Wajah lurus ke kamera',
    detail: 'Posisikan seluruh wajah berada di dalam garis panduan oval dengan jarak sekitar 30–40 cm.',
  },
];

export const PhotoCaptureStep: React.FC<PhotoCaptureStepProps> = ({
  onBack,
  onCaptureImage,
  onSelectDemoProfile,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showDemoPicker, setShowDemoPicker] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setCameraLoading(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleOpenCamera = async () => {
    setCameraError(null);
    setShowDemoPicker(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Browser atau perangkat ini tidak mendukung akses kamera langsung. Silakan gunakan tombol "Unggah Foto dari Perangkat" atau "Gunakan Foto Demo".'
      );
      return;
    }

    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 960 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);
      setCameraLoading(false);

      // Pasang stream ke elemen video pada frame berikutnya
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {
            // Abaikan error autoplay ringan
          });
        }
      });
    } catch {
      setCameraLoading(false);
      setCameraError(
        'Kamera tidak dapat dibuka atau izin kamera ditolak. Kamu tetap bisa melanjutkan dengan "Unggah Foto dari Perangkat" atau memilih "Gunakan Foto Demo".'
      );
    }
  };

  const handleTakeSnapshot = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror horizontal agar sesuai pratinjau selfie
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    onCaptureImage('camera', dataUrl);
  };

  const handleUploadChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setCameraError('File yang dipilih bukan gambar. Mohon pilih file JPG, PNG, atau WebP.');
      return;
    }

    setCameraError(null);
    stopCamera();

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCaptureImage('upload', reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#6B1337]">Langkah 2 dari 3 · Foto Wajah</p>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#2B1720] text-balance">
            Ambil atau unggah foto wajahmu
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#5A424D]">
            Posisikan wajah di dalam garis panduan oval supaya sistem dapat membaca kondisi kulitmu
            lebih baik.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            stopCamera();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 text-sm font-medium text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#EFE0E5] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ubah Kuesioner</span>
        </button>
      </div>

      {/* Tata letak 2 kolom desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Kolom Kiri: Area Kamera + 3 Tombol Aksi */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#EFE0E5] p-5 sm:p-6 space-y-5 shadow-[0_8px_28px_rgba(107,19,55,0.04)]">
          {/* Bingkai Kamera Marun Gelap */}
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#420C22] flex items-center justify-center">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover -scale-x-100"
              />
            ) : (
              <div className="text-center px-6">
                <p className="text-sm font-medium text-[#F5DCE4]">
                  {cameraLoading
                    ? 'Menyiapkan kamera perangkat...'
                    : 'Posisikan wajah di dalam garis oval'}
                </p>
                <p className="mt-1 text-xs text-[#E3B8C8]">
                  Klik &ldquo;Buka Kamera&rdquo;, unggah foto, atau pilih foto demo di bawah
                </p>
              </div>
            )}

            {/* Panduan Garis Oval Wajah */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-44 h-56 sm:w-52 sm:h-64 rounded-[999px] border-2 border-dashed border-[#F5DCE4]/70 shadow-[0_0_0_9999px_rgba(40,6,20,0.28)]" />
            </div>

            {cameraActive && (
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-center gap-3 z-20">
                <button
                  type="button"
                  onClick={handleTakeSnapshot}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-[#6B1337] hover:bg-[#FBECEF] font-semibold text-sm shadow-md transition-colors cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  <span>Ambil Foto Sekarang</span>
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2B1720]/80 text-white hover:bg-[#2B1720] text-sm font-medium transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                  <span>Tutup</span>
                </button>
              </div>
            )}
          </div>

          {/* Pesan fallback ramah jika kamera tidak tersedia / ditolak */}
          {cameraError && (
            <div
              role="alert"
              className="rounded-xl bg-[#FFF8E6] border border-[#F2DFB0] px-4 py-3 flex items-start gap-2.5 text-sm text-[#6E4D08]"
            >
              <AlertCircle className="h-4 w-4 text-[#9A6700] mt-0.5 shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Input file tersembunyi */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadChange}
            className="hidden"
            aria-label="Unggah Foto Wajah dari Perangkat"
          />

          {/* 3 Tombol Aksi Utama */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleOpenCamera}
              disabled={cameraLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="h-4 w-4" />
              <span>{cameraActive ? 'Kamera Aktif' : 'Buka Kamera'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#6B1337] bg-[#FBECEF] hover:bg-[#F5DCE4] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              <span>Unggah Foto dari Perangkat</span>
            </button>
          </div>

          {/* Tombol Foto Demo + Pemilih 3 Profil Demo */}
          <div className="pt-1 border-t border-[#F3E6EA]">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setCameraError(null);
                setShowDemoPicker((prev) => !prev);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#6B1337] hover:bg-[#FDF7F8] border border-dashed border-[#D6B1BF] hover:border-[#6B1337] rounded-xl transition-colors cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {showDemoPicker
                  ? 'Tutup Pilihan Foto Demo'
                  : 'Gunakan Foto Demo (Pilih 3 Profil Kulit)'}
              </span>
            </button>

            {showDemoPicker && (
              <div className="mt-4 space-y-3">
                <p className="text-xs font-medium text-[#6C5560]">
                  Pilih salah satu profil kulit demo di bawah ini untuk langsung melihat pratinjau
                  dan menguji hasil analisis:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {DEMO_PROFILES.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => onSelectDemoProfile(profile.id)}
                      className="group text-left rounded-xl bg-[#FDF7F8] hover:bg-[#FBECEF] border border-[#EFE0E5] hover:border-[#6B1337] p-3 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <DemoFaceIllustration profileId={profile.id} compact />
                        <p className="mt-2.5 text-xs font-semibold text-[#6B1337]">
                          Kulit {profile.skinTypeHint}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A424D] leading-snug">
                          {profile.tagline}
                        </p>
                      </div>
                      <span className="mt-2.5 inline-flex items-center text-xs font-semibold text-[#6B1337] group-hover:underline">
                        Pilih profil ini →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Kartu Panduan Syarat Foto */}
        <aside className="lg:col-span-5 rounded-2xl bg-white border border-[#EFE0E5] p-6 space-y-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2B1720]">
              Panduan agar hasil akurat
            </h2>
            <p className="mt-1 text-sm text-[#6C5560]">
              Pastikan foto wajahmu memenuhi tiga syarat sederhana berikut:
            </p>
          </div>

          <ul className="space-y-4">
            {PHOTO_GUIDELINES.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 h-6 w-6 rounded-full bg-[#FBECEF] text-[#6B1337] inline-flex items-center justify-center shrink-0">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#2B1720]">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[#6C5560] leading-relaxed">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#F3E6EA] flex items-start gap-2.5 text-xs text-[#6C5560]">
            <ShieldCheck className="h-4 w-4 text-[#6B1337] shrink-0 mt-0.5" />
            <span>
              Sesuai persetujuan UU PDP, foto wajahmu hanya diproses sementara di perangkat ini dan
              tidak disimpan ke database mana pun.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
