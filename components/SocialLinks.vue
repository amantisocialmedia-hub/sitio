<template>
  <div class="amanti-networks" role="group" aria-label="Redes sociales de Amanti">
    <a href="https://www.facebook.com/amanti.mx/" target="_blank" rel="noopener noreferrer" aria-label="Facebook de Amanti" title="Facebook">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M24 12a12 12 0 1 0-13.875 11.854v-8.385H7.078V12h3.047V9.356c0-3.008 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953h-1.513c-1.491 0-1.956.925-1.956 1.874V12h3.328l-.532 3.469h-2.796v8.385A12 12 0 0 0 24 12Z"/>
      </svg>
    </a>
    <a href="https://www.instagram.com/amanti.wellness" target="_blank" rel="noopener noreferrer" aria-label="Instagram de Amanti" title="Instagram">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2">
        <rect x="2" y="2" width="20" height="20" rx="6"/>
        <circle cx="12" cy="12" r="4.6"/>
        <circle cx="18" cy="6" r="1.35" fill="currentColor" stroke="none"/>
      </svg>
    </a>
    <a href="https://www.tiktok.com/@amanti.wellness" target="_blank" rel="noopener noreferrer" aria-label="TikTok de Amanti" title="TikTok">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M12.5 1h4a5.7 5.7 0 0 0 5.7 5.7v4a9.6 9.6 0 0 1-5.7-1.86v7.03a7.13 7.13 0 1 1-7.13-7.13c.38 0 .75.03 1.11.09v4.12a3.13 3.13 0 1 0 2.02 2.92Z"/>
      </svg>
    </a>
  </div>
</template>

<style scoped>
.amanti-networks { display:flex; align-items:center; justify-content:center; gap:4px; margin-top:20px }
.amanti-networks a {
  display:grid; place-items:center; width:44px; height:44px; padding:0; border:0;
  border-radius:50%; color:var(--purple); background:white; transition:background .18s,color .18s;
}
.amanti-networks svg { width:23px; height:23px }
.amanti-networks a:hover, .amanti-networks a:focus-visible { background:var(--purple); color:white }
.amanti-networks a:focus-visible { outline:2px solid var(--purple); outline-offset:2px }
</style>
