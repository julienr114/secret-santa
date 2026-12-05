<script setup lang="ts">
// The seats to fill: one to add, two in dashes; an edition without
// participants yet (README 23.5). Drawn in the manner of the app icon
// (ticket 235). Decorative: the words around it say the same.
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
      <linearGradient :id="`${uid}-te`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffa08f" />
        <stop offset="1" stop-color="#ff5a7a" />
      </linearGradient>
      <linearGradient :id="`${uid}-ge`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#cdb6ff" />
        <stop offset="1" stop-color="#8a68ef" />
      </linearGradient>
      <linearGradient :id="`${uid}-oe`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffd76a" />
        <stop offset="1" stop-color="#ff963a" />
      </linearGradient>
      <linearGradient :id="`${uid}-me`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6fe8b8" />
        <stop offset="1" stop-color="#16a59c" />
      </linearGradient>
      <linearGradient :id="`${uid}-ee`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf9" />
        <stop offset="1" stop-color="#ffe0d6" />
      </linearGradient>
      <linearGradient :id="`${uid}-fe`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9e1" />
        <stop offset="1" stop-color="#ffcfc2" />
      </linearGradient>
      <radialGradient :id="`${uid}-de`" cx=".5" cy=".45" r=".55">
        <stop offset="0" stop-color="#ffe6dc" />
        <stop offset="1" stop-color="#fff1ea" stop-opacity="0" />
      </radialGradient>
      <filter :id="`${uid}-se`" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="3"
          flood-color="#c2335a"
          flood-opacity=".18"
        />
      </filter>
    </defs>
    <circle cx="110" cy="76" r="70" :fill="`url(#${uid}-de)`" />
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
    <circle
      cx="58"
      cy="86"
      r="22"
      fill="#fffdf9"
      stroke="#ffc9bc"
      stroke-width="2.5"
      stroke-dasharray="5 6"
      stroke-linecap="round"
    />
    <circle cx="58" cy="80" r="6" fill="#ffd9cc" />
    <path d="M48 98 q10 -14 20 0" fill="#ffd9cc" />
    <circle
      cx="162"
      cy="86"
      r="22"
      fill="#fffdf9"
      stroke="#ffc9bc"
      stroke-width="2.5"
      stroke-dasharray="5 6"
      stroke-linecap="round"
    />
    <circle cx="162" cy="80" r="6" fill="#ffd9cc" />
    <path d="M152 98 q10 -14 20 0" fill="#ffd9cc" />
    <g :filter="`url(#${uid}-se)`">
      <circle cx="110" cy="80" r="30" :fill="`url(#${uid}-te)`" />
      <path
        d="M110 67v26M97 80h26"
        stroke="#fff"
        stroke-width="5"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>
