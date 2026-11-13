<template>
  <div class="not-found">
    <svg
      class="not-found__image"
      role="img"
      aria-label="Страница не найдена"
      viewBox="0 0 320 260"
    >
      <ellipse cx="160" cy="250" rx="120" ry="8" fill="#EDE3E1" />
      <path d="M248 250 v-78 q0 -14 8 -22 v-28 h12 v28 q8 8 8 22 v78z" fill="#4A2E30" />
      <rect x="251" y="190" width="22" height="30" rx="2" fill="#F1E6DC" />
      <path d="M255 200 h14 M255 207 h10" stroke="#722F37" stroke-width="2" stroke-linecap="round" />
      <rect x="256" y="118" width="12" height="8" fill="#722F37" />
      <path d="M88 128 q42 -16 84 0 l12 122 h-108z" fill="#FFFFFF" stroke="#E4D3D0" stroke-width="1.5" />
      <path d="M88 128 q18 -6 30 -6 l12 60 l12 -60 q12 0 30 6 l12 122 h-108z" fill="#722F37" />
      <circle cx="130" cy="198" r="2.5" fill="#E4D3D0" />
      <circle cx="130" cy="214" r="2.5" fill="#E4D3D0" />
      <path d="M98 248 l-6 -70" stroke="#5E2530" stroke-width="2" fill="none" opacity=".35" />
      <path d="M118 120 l12 6 l-12 6z M142 120 l-12 6 l12 6z" fill="#2B1F1F" />
      <circle cx="130" cy="126" r="3" fill="#2B1F1F" />
      <rect x="122" y="104" width="16" height="16" rx="4" fill="#E8C9B0" />
      <circle cx="130" cy="76" r="32" fill="#E8C9B0" />
      <path d="M97 72 q2 -38 34 -38 q30 0 32 32 q-12 -16 -32 -16 q-22 0 -34 22z" fill="#3A2A26" />
      <path d="M116 66 q5 -4 10 -1 M136 65 q5 -3 10 1" stroke="#3A2A26" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <path d="M115 76 q5 4 10 0 M137 76 q5 4 10 0" stroke="#3A2A26" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <path d="M112 92 q9 -8 18 -2 q9 -6 18 2 q-6 2 -10 0 q-4 4 -8 2 q-4 2 -8 -2 q-4 2 -10 0z" fill="#3A2A26" />
      <path d="M112 92 q-6 0 -6 -6 M148 92 q6 0 6 -6" stroke="#3A2A26" stroke-width="2" fill="none" stroke-linecap="round" />
      <path d="M124 100 q6 3 12 0" stroke="#A0705C" stroke-width="2" fill="none" stroke-linecap="round" />
      <circle cx="101" cy="80" r="5" fill="#E0BBA0" />
      <path d="M170 132 C190 128 204 112 210 92" fill="none" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" />
      <path d="M170 132 C190 128 204 112 210 92" fill="none" stroke="#E4D3D0" stroke-width="22" stroke-linecap="round" opacity=".5" />
      <path d="M170 132 C190 128 204 112 210 92" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round" />
      <circle cx="212" cy="86" r="9" fill="#E8C9B0" />
      <path d="M198 30 q0 28 16 30 q16 -2 16 -30z" fill="#FFFFFF" fill-opacity=".6" stroke="#8A7573" stroke-width="2" />
      <path d="M199.5 42 q2 16 14.5 17 q12.5 -1 14.5 -17z" fill="#8E3D46" />
      <path d="M214 60 v30" stroke="#8A7573" stroke-width="2.5" />
      <ellipse cx="214" cy="92" rx="10" ry="3" fill="none" stroke="#8A7573" stroke-width="2.5" />
      <path d="M203 36 q2 10 6 14" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" />
      <path d="M90 132 C78 150 74 172 80 196" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round" />
      <path d="M66 186 h30 l-4 34 h-22z" fill="#F7F1F0" stroke="#E4D3D0" stroke-width="1.5" />
      <path d="M238 34 q6 -6 4 -14 M250 44 q8 -4 8 -12" stroke="#A2554A" stroke-width="2" fill="none" stroke-linecap="round" />
    </svg>
    <div class="not-found__code">404</div>
    <h1 class="not-found__title">Страница не существует</h1>
  </div>
</template>

<style lang="scss">
@import '@/styles/colors';

.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: calc(100vh - 160px);
  padding: 24px;
  box-sizing: border-box;
  text-align: center;

  &__image {
    width: 320px;
    max-width: 100%;
    height: auto;
  }

  &__code {
    font-family: 'Spectral', Georgia, serif;
    font-size: 112px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.02em;
    color: $color-border;
    margin-top: 8px;
  }

  &__title {
    margin: 0;
    font-family: 'Spectral', Georgia, serif;
    font-size: 28px;
    font-weight: 700;
    color: $color-primary-text;
  }
}
</style>
