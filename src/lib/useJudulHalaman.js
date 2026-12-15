// src/lib/useJudulHalaman.js — judul tab peramban untuk halaman TANPA AppShell.
//
// AppShell sudah mengatur document.title untuk halaman di dalam aplikasi.
// Halaman publik pohon, dampak publik, dan 404 tidak memakai AppShell, jadi
// judul tab-nya tertinggal dari halaman sebelumnya. Hook ini mengisinya.

import { useEffect } from "react";

export function useJudulHalaman(judul) {
  useEffect(() => {
    if (judul) document.title = `${judul} · Giricahyo Carbon`;
  }, [judul]);
}
