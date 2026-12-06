export function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  const dotIndicators = {
    success: '<span class="w-2 h-2 rounded-full bg-softgreen-600 shrink-0"></span>',
    warning: '<span class="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>',
    error: '<span class="w-2 h-2 rounded-full bg-rose-600 shrink-0"></span>',
    info: '<span class="w-2 h-2 rounded-full bg-warmamber-600 shrink-0"></span>'
  };
  const dot = dotIndicators[type] || dotIndicators.info;
  el.className = 'pointer-events-auto px-4 py-3 rounded-xl bg-white/95 backdrop-blur-md text-stone-900 border border-stone-200/90 shadow-warm-md text-xs font-semibold flex items-center gap-2.5 transition-all duration-300';
  el.innerHTML = `${dot}<span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 3600);
}
