const commitSha =
  typeof process.env.NEXT_PUBLIC_COMMIT_SHA === 'string'
    ? process.env.NEXT_PUBLIC_COMMIT_SHA
    : '';
const shortCommit = commitSha ? commitSha.slice(0, 7) : 'dev';

export function logConsoleBanner(): void {
  if (typeof console === 'undefined' || typeof window === 'undefined') return;
  const w = window as Window & { __zis3cBannerLogged?: boolean };
  if (w.__zis3cBannerLogged) return;
  w.__zis3cBannerLogged = true;

  console.log(
    `%cZIS3C %c— Kali XFCE Portfolio\n%cCybersecurity researcher, purple team, reverse engineering trainer.\n%cSource: https://github.com/zis3c/Kali-XFCE-Portfolio\n%ccommit: ${shortCommit}`,
    'font-size:14px;font-weight:800;color:#e5e7eb',
    'color:#367BF0;font-size:14px;font-weight:800',
    'color:#94a3b8;font-size:12px',
    'color:#64748b;font-size:11px;font-family:ui-monospace,monospace',
    'color:#64748b;font-size:11px;font-family:ui-monospace,monospace'
  );
}
