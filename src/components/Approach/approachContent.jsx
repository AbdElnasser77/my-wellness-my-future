/*
 * Copy for the "who we are" chapters: the Intro, and Promise (with our
 * mission and vision). Text adapted from the live site (mission, vision, goals).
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

// Mission + Vision: floating cards beside the Promise one, same style
export const MISSION = {
  eyebrow: 'Our mission',
  title: 'Wellness for every stage of life — guided by your goals and your well-being.',
}

export const VISION = {
  eyebrow: 'Our vision',
  title: 'A world where every Emirati employee lives in harmony with body, mind and spirit.',
}

export const PROMISE = {
  eyebrow: 'Our promise',
  title: 'We take the time to understand what matters to you — and grow with you.',
  image: '/Golden%20Hour%20City%20Portrait.png', // woman in the city at golden hour
  closing: 'When women are well, *communities thrive.*',
}

/** "a *b* c" → ['a ', <em>b</em>, ' c'] */
export function withItalics(text) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : part,
  )
}
