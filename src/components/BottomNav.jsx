// src/components/BottomNav.jsx
//
// Navigasi bawah untuk layar kecil. Sebelumnya di ponsel tidak ada navigasi
// sama sekali untuk role mana pun.

import { NavLink } from "react-router-dom";
import { Plus } from "lucide-react";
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
              `flex-1 min-w-min flex flex-col items-center justify-center gap-0.5 py-2 min-h-14 text-xs font-medium transition-colors ${
                isActive ? "text-brand-ink" : "text-ink-faint"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {item.tonjol ? (
                  // Menyembul di atas bilah; ring sewarna bilah memisahkannya dari isi halaman.
                  <span className="-mt-7 grid size-12 place-items-center rounded-full bg-brand text-surface ring-4 ring-surface">
                    <Plus size={28} strokeWidth={2.6} />
                  </span>
                ) : (
                  <item.icon size={19} strokeWidth={isActive ? 2.4 : 1.9} />
                )}
                {/* Tanpa `truncate`: label yang terpotong membuat pengguna menebak
                    tujuannya — lebih baik membungkus dua baris. min-w-min di tautan
                    membuat kolom sama lebar selama kata terpanjangnya muat, dan
                    melebar sedikit (bukan memenggal kata) di ponsel 320px. */}
                <span className="max-w-full px-0.5 text-center leading-tight break-words">{t(item.key)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
