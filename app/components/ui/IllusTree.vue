<script setup lang="ts">
// The tree and its parcels: the masked fir (a coral fir wearing a purple band),
// a golden parcel and a purple one. In place of the logo on the screens
// before logging in (README 23.5), where it carries the name of the
// application. Drawn in the manner of the app icon (ticket 235): gradients,
// soft edges, no outline. Decorative without a label.
defineProps<{
  /** Its name for screen readers, when it stands for the logo. */
  label?: string;
}>();
const uid = useId();
</script>

<template>
  <svg
    viewBox="0 0 220 150"
    fill="none"
    class="h-auto w-50 shrink-0"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <defs>
      <linearGradient :id="`${uid}-tc`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffa08f" />
        <stop offset="1" stop-color="#ff5a7a" />
      </linearGradient>
      <linearGradient :id="`${uid}-gc`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#cdb6ff" />
        <stop offset="1" stop-color="#8a68ef" />
      </linearGradient>
      <linearGradient :id="`${uid}-oc`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffd76a" />
        <stop offset="1" stop-color="#ff963a" />
      </linearGradient>
      <linearGradient :id="`${uid}-mc`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6fe8b8" />
        <stop offset="1" stop-color="#16a59c" />
      </linearGradient>
      <linearGradient :id="`${uid}-ec`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf9" />
        <stop offset="1" stop-color="#ffe0d6" />
      </linearGradient>
      <linearGradient :id="`${uid}-fc`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9e1" />
        <stop offset="1" stop-color="#ffcfc2" />
      </linearGradient>
      <radialGradient :id="`${uid}-dc`" cx=".5" cy=".45" r=".55">
        <stop offset="0" stop-color="#ffe6dc" />
        <stop offset="1" stop-color="#fff1ea" stop-opacity="0" />
      </radialGradient>
      <filter :id="`${uid}-sc`" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="3"
          flood-color="#c2335a"
          flood-opacity=".18"
        />
      </filter>
    </defs>
    <circle cx="110" cy="76" r="70" :fill="`url(#${uid}-dc)`" />
    <ellipse cx="110" cy="132" rx="80" ry="7" fill="#ffd9cc" opacity=".55" />
    <path
      d="M184 26Q184 34 192 34Q184 34 184 42Q184 34 176 34Q184 34 184 26Z"
      fill="#cdb6ff"
    />
    <path
      d="M36 38Q36 44 42 44Q36 44 36 50Q36 44 30 44Q36 44 36 38Z"
      fill="#ffd76a"
    />
    <path
      d="M196 85.5Q196 90 200.5 90Q196 90 196 94.5Q196 90 191.5 90Q196 90 196 85.5Z"
      fill="#ffa08f"
    />
    <circle cx="28" cy="96" r="3" fill="#cdb6ff" />
    <circle cx="166" cy="16" r="2.5" fill="#ffa08f" />
    <g
      :filter="`url(#${uid}-sc)`"
      transform="translate(104 134) scale(2.3) translate(-32 -52)"
    >
      <rect x="29.5" y="47" width="5" height="5" rx="1.8" fill="#e0455f" />
      <g transform="translate(32 29) scale(1.15) translate(-32 -33)">
        <path
          d="M32 17 Q38 24 41 28 Q39 29.5 36.6 29.3 Q40.5 33 44 37 Q41.5 38.6 38.6 38.6 Q43 42.5 47 46 Q40 48.6 32 48.6 Q24 48.6 17 46 Q21 42.5 25.4 38.6 Q22.5 38.6 20 37 Q23.5 33 27.4 29.3 Q25 29.5 23 28 Q26 24 32 17Z"
          :fill="`url(#${uid}-tc)`"
          :stroke="`url(#${uid}-tc)`"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      </g>
      <g>
        <path d="M43 26.5 q5 -2 9 1 q-3 2 -2 6 q-4 -2 -7 -4 Z" fill="#7a4fc4" />
        <path d="M43 28.5 q4 3 6 9 q-3 -1 -5 1 q0 -5 -3 -8 Z" fill="#7a4fc4" />
        <circle cx="44" cy="27.5" r="2.2" fill="#7a4fc4" />
        <path
          d="M21 25 Q32 23.5 43 25 L43 30 Q32 31.5 21 30 Z"
          fill="#7a4fc4"
        />
        <ellipse cx="28" cy="27.5" rx="2.6" ry="1.9" fill="#ffb3b8" />
        <ellipse cx="36" cy="27.5" rx="2.6" ry="1.9" fill="#ffb3b8" />
      </g>
    </g>
    <g :filter="`url(#${uid}-sc)`">
      <rect
        x="140"
        y="104"
        width="34"
        height="28"
        rx="6.12"
        :fill="`url(#${uid}-gc)`"
      />
      <rect
        x="154.62"
        y="104"
        width="4.760000000000001"
        height="28"
        fill="#fff"
        opacity=".75"
      />
      <rect
        x="140"
        y="112.96000000000001"
        width="34"
        height="4.08"
        fill="#fff"
        opacity=".75"
      />
      <path
        d="M157.0 104 q-9.520000000000001 -10.2 -12.24 -2.04 q1.36 5.44 12.24 2.04 q9.520000000000001 -10.2 12.24 -2.04 q-1.36 5.44 -12.24 2.04"
        fill="none"
        :stroke="`url(#${uid}-gc)`"
        stroke-width="2.72"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </g>
    <g :filter="`url(#${uid}-sc)`">
      <rect
        x="40"
        y="112"
        width="26"
        height="20"
        rx="4.68"
        :fill="`url(#${uid}-oc)`"
      />
      <rect
        x="51.18"
        y="112"
        width="3.6400000000000006"
        height="20"
        fill="#fff"
        opacity=".75"
      />
      <rect
        x="40"
        y="118.4"
        width="26"
        height="3.12"
        fill="#fff"
        opacity=".75"
      />
      <path
        d="M53.0 112 q-7.280000000000001 -7.8 -9.36 -1.56 q1.04 4.16 9.36 1.56 q7.280000000000001 -7.8 9.36 -1.56 q-1.04 4.16 -9.36 1.56"
        fill="none"
        :stroke="`url(#${uid}-oc)`"
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>
