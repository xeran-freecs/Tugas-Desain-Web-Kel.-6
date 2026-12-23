const mediaInput = document.getElementById('media-upload');
const dropzone = document.querySelector('label.upload-dropzone');
const previewMedia = document.querySelector('figure.preview-media');
const kategoriRadios = document.querySelectorAll(
  '#kat-elektronik, #kat-pakaian, #kat-buku, input[name="kategori_barang"]'
);

const dropzoneSpan = dropzone ? dropzone.querySelector('span') : null;
const defaultDropzoneText = dropzoneSpan
  ? dropzoneSpan.textContent
  : 'Unggah barang dan produk';

let currentObjectUrl = null;

function clearMediaPreview(resetInput = false) {
  if (dropzone) {
    dropzone.querySelectorAll('.dropzone-silhouette').forEach((el) => el.remove());
    dropzone.classList.remove('has-media');
  }
  if (previewMedia) {
    previewMedia.querySelectorAll('.preview-original').forEach((el) => el.remove());
  }
  if (dropzoneSpan) {
    dropzoneSpan.textContent = defaultDropzoneText;
  }
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  if (resetInput && mediaInput) {
    mediaInput.value = '';
  }
}

if (mediaInput && dropzone && previewMedia) {
  mediaInput.addEventListener('change', () => {
    clearMediaPreview(false);
    const file = mediaInput.files[0];
    if (!file) return;

    currentObjectUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');

    // Kotak 2: siluet gambar/video di belakang ikon & teks
    const silhouetteEl = document.createElement(isVideo ? 'video' : 'img');
    silhouetteEl.src = currentObjectUrl;
    silhouetteEl.className = 'dropzone-silhouette';
    if (isVideo) {
      silhouetteEl.muted = true;
      silhouetteEl.playsInline = true;
      silhouetteEl.preload = 'metadata';
    } else {
      silhouetteEl.alt = '';
      silhouetteEl.setAttribute('aria-hidden', 'true');
    }
    dropzone.appendChild(silhouetteEl);
    dropzone.classList.add('has-media');

    if (dropzoneSpan) {
      dropzoneSpan.textContent =
        mediaInput.files.length > 1
          ? `${mediaInput.files.length} file dipilih — klik untuk ganti`
          : 'Klik untuk ganti barang / produk';
    }

    // Kotak 5: gambar/video asli tajam
    const originalEl = document.createElement(isVideo ? 'video' : 'img');
    originalEl.src = currentObjectUrl;
    originalEl.className = 'preview-original';
    if (isVideo) {
      originalEl.controls = true;
      originalEl.muted = true;
      originalEl.playsInline = true;
    } else {
      originalEl.alt = file.name;
    }
    previewMedia.appendChild(originalEl);
  });
}

// Sinkronisasi teks nama barang, harga, & metode COD di kotak 5
const previewTitle = document.querySelector('.preview-item-title');
const previewMeta = document.querySelector('.preview-item-meta');
const metodeSerah = document.getElementById('metode-serah');

const kategoriMap = {
  'kat-elektronik': { nama: '#el-nama', harga: '#el-harga' },
  'kat-pakaian': { nama: '#pk-nama', harga: '#pk-harga' },
  'kat-buku': { nama: '#bk-nama', harga: '#bk-harga' }
};

function updateTextPreview() {
  if (!previewTitle || !previewMeta) return;
  const checked = Array.from(kategoriRadios).find((radio) => radio.checked);
  const fields = kategoriMap[checked ? checked.id : 'kat-elektronik'];
  if (!fields) return;

  const namaVal = document.querySelector(fields.nama)?.value.trim();
  const rawHarga = document.querySelector(fields.harga)?.value;
  const hargaNum = Number(rawHarga);
  const hargaText =
    rawHarga && hargaNum > 0
      ? 'Rp ' + hargaNum.toLocaleString('id-ID')
      : 'Rp 0';
  const metodeText =
    metodeSerah?.options[metodeSerah.selectedIndex]?.text || 'COD di kampus';

  previewTitle.textContent = namaVal || 'Nama barang';
  previewMeta.textContent = `${hargaText} | ${metodeText}`;
}

// Pindah kategori -> hapus gambar di kotak 2 & 5, kosongkan input file, update teks pratinjau
kategoriRadios.forEach((radio) => {
  radio.addEventListener('change', () => {
    clearMediaPreview(true);
    updateTextPreview();
  });
});

metodeSerah?.addEventListener('change', updateTextPreview);
Object.values(kategoriMap).forEach(({ nama, harga }) => {
  document.querySelector(nama)?.addEventListener('input', updateTextPreview);
  document.querySelector(harga)?.addEventListener('input', updateTextPreview);
});