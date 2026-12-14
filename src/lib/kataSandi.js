// Sama dengan aturan backend: Password::min(8)->letters()->numbers()
// (AccountController::store dan ::updatePassword). Satu sumber supaya
// pengguna tahu syaratnya SEBELUM mengirim, bukan lewat galat 422.
export const MIN_PANJANG_SANDI = 8;

export function kataSandiValid(nilai) {
  return typeof nilai === "string"
    && nilai.length >= MIN_PANJANG_SANDI
    && /[A-Za-z]/.test(nilai)
    && /[0-9]/.test(nilai);
}
