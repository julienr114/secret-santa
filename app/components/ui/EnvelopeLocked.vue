<script setup lang="ts">
// The envelope of a link that no longer works: peach, closed, with a padlock
// on a purple badge. Drawn in the manner of the app icon (ticket 235).
// Decorative: the words around it say the same.
const uid = useId();
</script>

<template>
  <svg
    viewBox="0 0 220 150"
    fill="none"
    class="h-auto w-46 shrink-0"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient :id="`${uid}-tl`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffa08f" />
        <stop offset="1" stop-color="#ff5a7a" />
      </linearGradient>
      <linearGradient :id="`${uid}-gl`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#cdb6ff" />
        <stop offset="1" stop-color="#8a68ef" />
      </linearGradient>
      <linearGradient :id="`${uid}-ol`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffd76a" />
        <stop offset="1" stop-color="#ff963a" />
      </linearGradient>
      <linearGradient :id="`${uid}-ml`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6fe8b8" />
        <stop offset="1" stop-color="#16a59c" />
      </linearGradient>
      <linearGradient :id="`${uid}-el`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf9" />
        <stop offset="1" stop-color="#ffe0d6" />
      </linearGradient>
      <linearGradient :id="`${uid}-fl`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9e1" />
        <stop offset="1" stop-color="#ffcfc2" />
      </linearGradient>
      <radialGradient :id="`${uid}-dl`" cx=".5" cy=".45" r=".55">
        <stop offset="0" stop-color="#ffe6dc" />
        <stop offset="1" stop-color="#fff1ea" stop-opacity="0" />
      </radialGradient>
      <filter :id="`${uid}-sl`" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="3"
          flood-color="#c2335a"
          flood-opacity=".18"
        />
      </filter>
    </defs>
    <circle cx="110" cy="76" r="70" :fill="`url(#${uid}-dl)`" />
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
    <g :filter="`url(#${uid}-sl)`" transform="rotate(-5 110 80)">
      <rect
        x="50"
        y="42"
        width="120"
        height="80"
        rx="16"
        :fill="`url(#${uid}-el)`"
      />
      <path
        d="M58 116 L100 86 M162 116 L120 86"
        stroke="#ffc9bc"
        stroke-width="2.5"
        stroke-linecap="round"
      />
      <path
        d="M50 56 Q50 42 66 42 H154 Q170 42 170 56 L120 92 Q110 99 100 92 Z"
        :fill="`url(#${uid}-fl)`"
      />
    </g>
    <g :filter="`url(#${uid}-sl)`">
      <circle cx="110" cy="84" r="19" :fill="`url(#${uid}-gl)`" />
      <rect x="101" y="82" width="18" height="13" rx="3.5" fill="#fff" />
      <path
        d="M104.5 82v-3.5a5.5 5.5 0 0 1 11 0V82"
        stroke="#fff"
        stroke-width="3"
        fill="none"
      />
      <circle cx="110" cy="88" r="1.8" fill="#8a68ef" />
    </g>
  </svg>
</template>
