// src/components/BottomNav.jsx
//
// Navigasi bawah untuk layar kecil. Sebelumnya di ponsel tidak ada navigasi
// sama sekali untuk role mana pun.

import { NavLink } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { useLanguage } from "../lib/LanguageContext";
import { bottomNavFor } from "../lib/navConfig";
import { pramuat } from "../lib/halaman";

export default function BottomNav() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const items = bottomNavFor(user?.role);

  if (items.length < 2) return null;

  return (
    <nav
      aria-label="Navigasi bawah"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur border-t border-line"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-stretch">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            // Sentuhan jari mendahului klik ±100 ms — cukup untuk mulai
            // mengunduh berkas halamannya (lihat lib/halaman.js).
            onTouchStart={() => pramuat(item.to)}
            onMouseEnter={() => pramuat(item.to)}
            className={({ isActive }) =>
              `flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-2 min-h-14 text-xs font-medium transition-colors ${
                isActive ? "text-brand-ink" : "text-ink-faint"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={19} strokeWidth={isActive ? 2.4 : 1.9} />
                {/* Tanpa `truncate`: dengan teks 14px, "Pohon Dukungan" butuh ±95px sementara
                    tiap kolom 93px. Label navigasi yang terpotong membuat pengguna
                    menebak tujuannya — lebih baik membungkus dua baris. min-w-0 di
                    tautan membuat keempat kolom tetap sama lebar. */}
                <span className="max-w-full px-0.5 text-center leading-tight break-words">{t(item.key)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
