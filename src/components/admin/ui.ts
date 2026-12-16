/* The "!" on font utilities is needed: globals.css sets "font: inherit" on every button and field, outside any layer. */
export const inputClass =
  "w-full rounded-xl border border-[#202020]/15 bg-white px-3.5 py-2.5 text-[15px]! text-[#202020] transition placeholder:text-[#757575] hover:border-[#202020]/35";
export const labelClass = "mb-1.5 block text-[13px] font-semibold text-[#424242]";
export const cardClass = "rounded-2xl border border-[#202020]/8 bg-white";
export const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#ffc547] px-4 text-[14px]! font-bold! text-[#202020] transition hover:bg-[#f5b52c] disabled:opacity-60";
export const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#202020]/15 bg-white px-4 text-[14px]! font-semibold! text-[#202020] transition hover:bg-[#f1f1f1] disabled:opacity-60";
export const dangerButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-[14px]! font-semibold! text-[#b42318] transition hover:bg-[#b42318]/8 disabled:opacity-60";
