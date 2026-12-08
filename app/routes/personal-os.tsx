import type { MetaFunction } from 'react-router'
import { PersonalOsCategories } from '~/components/PersonalOsCategories'
import { pageMeta } from '~/lib/seo'

export const meta: MetaFunction = () =>
  pageMeta({
    path: '/personal-os',
    title: 'Personal OS',
    description: 'A personal index for thinking, reviews, reusable skills, and logs.',
  })

/** The four registered Post categories are the Personal OS entry points. */
export default function PersonalOs() {
  return (
    <>
      <header className="page-head">
        <div className="eyebrow">PERSONAL OS</div>
        <h1>Turn long-term direction into daily action.</h1>
        <p>Browse writing by the four kinds of work it records: thinking, reviewing, practicing, and logging.</p>
      </header>

      <PersonalOsCategories />
    </>
  )
}
