<script setup lang="ts">
// The wreath and its bow: in place of the logo on an invitation link
// (README 23.5), where it carries the name of the application. Drawn in the
// manner of the app icon (ticket 235). Decorative without a label.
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
    class="h-auto w-42 shrink-0"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <defs>
      <linearGradient :id="`${uid}-tw`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffa08f" />
        <stop offset="1" stop-color="#ff5a7a" />
      </linearGradient>
      <linearGradient :id="`${uid}-gw`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#cdb6ff" />
        <stop offset="1" stop-color="#8a68ef" />
      </linearGradient>
      <linearGradient :id="`${uid}-ow`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffd76a" />
        <stop offset="1" stop-color="#ff963a" />
      </linearGradient>
      <linearGradient :id="`${uid}-mw`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6fe8b8" />
        <stop offset="1" stop-color="#16a59c" />
      </linearGradient>
      <linearGradient :id="`${uid}-ew`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf9" />
        <stop offset="1" stop-color="#ffe0d6" />
      </linearGradient>
      <linearGradient :id="`${uid}-fw`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9e1" />
        <stop offset="1" stop-color="#ffcfc2" />
      </linearGradient>
      <radialGradient :id="`${uid}-dw`" cx=".5" cy=".45" r=".55">
        <stop offset="0" stop-color="#ffe6dc" />
        <stop offset="1" stop-color="#fff1ea" stop-opacity="0" />
      </radialGradient>
      <filter :id="`${uid}-sw`" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="3"
          flood-color="#c2335a"
          flood-opacity=".18"
        />
      </filter>
    </defs>
    <circle cx="110" cy="76" r="70" :fill="`url(#${uid}-dw)`" />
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
    <g :filter="`url(#${uid}-sw)`">
      <circle
        cx="110"
        cy="74"
        r="40"
        :stroke="`url(#${uid}-mw)`"
        stroke-width="16"
        fill="none"
      />
      <circle cx="150.0" cy="74.0" r="3.2" fill="#ffd76a" />
      <circle cx="142.4" cy="97.5" r="3.2" fill="#ff7d8c" />
      <circle cx="122.4" cy="112.0" r="3.2" fill="#cdb6ff" />
      <circle cx="97.6" cy="112.0" r="3.2" fill="#ffd76a" />
      <circle cx="77.6" cy="97.5" r="3.2" fill="#ff7d8c" />
      <circle cx="70.0" cy="74.0" r="3.2" fill="#cdb6ff" />
      <circle cx="77.6" cy="50.5" r="3.2" fill="#ffd76a" />
      <circle cx="97.6" cy="36.0" r="3.2" fill="#ff7d8c" />
      <circle cx="122.4" cy="36.0" r="3.2" fill="#cdb6ff" />
      <circle cx="142.4" cy="50.5" r="3.2" fill="#ffd76a" />
      <path
        d="M110 112 q-14 -14 -22 -4 q4 9 22 4 q14 -14 22 -4 q-4 9 -22 4Z"
        fill="#7a4fc4"
      />
      <path
        d="M106 114 l-7 16 l7 -3 l3 6 l3 -16Z M114 114 l7 16 l-7 -3 l-3 6 l-3 -16Z"
        fill="#7a4fc4"
      />
      <circle cx="110" cy="112" r="4.5" fill="#8a68ef" />
    </g>
  </svg>
</template>
