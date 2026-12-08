import { Link } from 'react-router'
import { postCategoryName, POST_CATEGORIES } from '~/lib/post-categories'

/** Shared category navigation for Home and Personal OS. */
export function PersonalOsCategories({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
      <nav className="personal-os-grid" aria-label="Personal OS categories">
        {POST_CATEGORIES.map((category) => (
          <Link
            className="personal-os-card"
            data-category={category.slug}
            key={category.slug}
            to={`/personal-os/${category.slug}/`}
          >
            <span className="personal-os-card-art" aria-hidden="true">
              <span className="personal-os-card-index">PERSONAL OS / {String(category.order).padStart(2, '0')}</span>
              <span className="personal-os-card-word">{postCategoryName(category.slug)}</span>
            </span>
            <div className="personal-os-card-body">
              <Heading>{postCategoryName(category.slug)}</Heading>
              <p>{category.description}</p>
              <span className="personal-os-card-action">查看相关文章 <span aria-hidden="true">↗</span></span>
            </div>
          </Link>
        ))}
      </nav>
  )
}
