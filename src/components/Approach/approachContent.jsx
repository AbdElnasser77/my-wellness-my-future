/*
 * Copy for the "who we are" chapters: Intro statement, Mission, Vision
 * and Promise. Text adapted from the live site (mission, vision, goals).
 */

import { ChartNoAxesColumnIncreasing, Flower2, HeartPulse, Leaf } from 'lucide-react'

export const INTRO = {
  eyebrow: 'Our philosophy',
  // headline lines; words wrapped in * are italic (and "Life" leaf green)
  title: ['A Healthier', '*Life* Begins', '*With You.*'],
  text:
    'It’s more than a health initiative. It’s a growing community committed to empowering Emirati employees to take charge of their physical, emotional, and mental wellbeing.',
  image: '/about-idea.png', // woman by the water at golden hour
  goalsTitle: 'Our Goals',
  // each goal with its line icon (lucide)
  goals: [
    { text: 'Promote Preventive Health & Wellness', icon: HeartPulse },
    { text: 'Wellness for Emirati Empowerment', icon: Leaf },
    { text: 'Embrace Natural, Holistic Beauty', icon: Flower2 },
    { text: 'A Safe Space for Growth', icon: ChartNoAxesColumnIncreasing },
  ],
}

export const MISSION = {
  eyebrow: 'Our mission',
  title: 'Wellness for every *stage* of life.',
  text:
    'A visionary wellness project by the expert team at Everlast Wellness Medical Center — born in March 2023 and brought to life in October 2023 as a model for empowering Emirati employees.',
  strong: 'Every program is guided by your goals, your schedule and your well-being.',
  image: '/bottom-1-scaled.webp', // cut-out wildflowers (transparent)
}

export const VISION = {
  eyebrow: 'Our vision',
  title: 'We believe wellness should bring balance, confidence and peace of mind.',
  text:
    'A world where every Emirati employee lives in harmony with body, mind, and spirit — where wellness is not a luxury but a right.',
  strong: 'Born in Abu Dhabi to help every woman take charge of her health with confidence, compassion, and clarity.',
  image: '/nature/hills.webp',
}

export const PROMISE = {
  eyebrow: 'Our promise',
  title: 'We take the time to understand what matters to you — and grow with you.',
  points: [
    'Promote preventive health & wellness',
    'Embrace natural, holistic beauty',
    'Wellness for Emirati empowerment',
    'A safe space for growth',
  ],
  image: '/Golden%20Hour%20City%20Portrait.png', // woman in the city at golden hour
  closing: 'When women are well, *communities thrive.*',
}

/** "a *b* c" → ['a ', <em>b</em>, ' c'] */
export function withItalics(text) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : part,
  )
}
