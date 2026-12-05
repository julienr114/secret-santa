<script setup lang="ts">
// Three parcels and a tick: the group is joined (README 23.5). Drawn in the
// manner of the app icon (ticket 235). Decorative: the words around it say
// the same.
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
      <linearGradient :id="`${uid}-tp`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffa08f" />
        <stop offset="1" stop-color="#ff5a7a" />
      </linearGradient>
      <linearGradient :id="`${uid}-gp`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#cdb6ff" />
        <stop offset="1" stop-color="#8a68ef" />
      </linearGradient>
      <linearGradient :id="`${uid}-op`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffd76a" />
        <stop offset="1" stop-color="#ff963a" />
      </linearGradient>
      <linearGradient :id="`${uid}-mp`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6fe8b8" />
        <stop offset="1" stop-color="#16a59c" />
      </linearGradient>
      <linearGradient :id="`${uid}-ep`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf9" />
        <stop offset="1" stop-color="#ffe0d6" />
      </linearGradient>
      <linearGradient :id="`${uid}-fp`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9e1" />
        <stop offset="1" stop-color="#ffcfc2" />
      </linearGradient>
      <radialGradient :id="`${uid}-dp`" cx=".5" cy=".45" r=".55">
        <stop offset="0" stop-color="#ffe6dc" />
        <stop offset="1" stop-color="#fff1ea" stop-opacity="0" />
      </radialGradient>
      <filter :id="`${uid}-sp`" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="3"
          flood-color="#c2335a"
          flood-opacity=".18"
        />
      </filter>
    </defs>
    <circle cx="110" cy="76" r="70" :fill="`url(#${uid}-dp)`" />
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
    <g :filter="`url(#${uid}-sp)`">
      <rect
        x="62"
        y="96"
        width="32"
        height="26"
        rx="5.76"
        :fill="`url(#${uid}-op)`"
      />
      <rect
        x="75.76"
        y="96"
        width="4.48"
        height="26"
        fill="#fff"
        opacity=".75"
      />
      <rect
        x="62"
        y="104.32"
        width="32"
        height="3.84"
        fill="#fff"
        opacity=".75"
      />
      <path
        d="M78.0 96 q-8.96 -9.6 -11.52 -1.92 q1.28 5.12 11.52 1.92 q8.96 -9.6 11.52 -1.92 q-1.28 5.12 -11.52 1.92"
        fill="none"
        :stroke="`url(#${uid}-op)`"
        stroke-width="2.56"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </g>
    <g :filter="`url(#${uid}-sp)`">
      <rect
        x="124"
        y="98"
        width="28"
        height="24"
        rx="5.04"
        :fill="`url(#${uid}-gp)`"
      />
      <rect
        x="136.04"
        y="98"
        width="3.9200000000000004"
        height="24"
        fill="#fff"
        opacity=".75"
      />
      <rect
        x="124"
        y="105.68"
        width="28"
        height="3.36"
        fill="#fff"
        opacity=".75"
      />
      <path
        d="M138.0 98 q-7.840000000000001 -8.4 -10.08 -1.68 q1.12 4.48 10.08 1.68 q7.840000000000001 -8.4 10.08 -1.68 q-1.12 4.48 -10.08 1.68"
        fill="none"
        :stroke="`url(#${uid}-gp)`"
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </g>
    <g :filter="`url(#${uid}-sp)`">
      <rect
        x="88"
        y="76"
        width="44"
        height="46"
        rx="7.92"
        :fill="`url(#${uid}-tp)`"
      />
      <rect
        x="106.92"
        y="76"
        width="6.16"
        height="46"
        fill="#fff"
        opacity=".75"
      />
      <rect
        x="88"
        y="90.72"
        width="44"
        height="5.279999999999999"
        fill="#fff"
        opacity=".75"
      />
      <path
        d="M110.0 76 q-12.32 -13.2 -15.84 -2.6399999999999997 q1.76 7.04 15.84 2.6399999999999997 q12.32 -13.2 15.84 -2.6399999999999997 q-1.76 7.04 -15.84 2.6399999999999997"
        fill="none"
        :stroke="`url(#${uid}-tp)`"
        stroke-width="3.52"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </g>
    <g :filter="`url(#${uid}-sp)`">
      <circle cx="140" cy="62" r="17" :fill="`url(#${uid}-mp)`" />
      <path
        d="M132 62.5l5.5 5.5 10-11"
        stroke="#fff"
        stroke-width="3.5"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </g>
  </svg>
</template>
