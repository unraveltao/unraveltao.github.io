import { useState } from 'react'
import { Icon } from '~/components/Icon'
import { CONTENT_ACCOUNTS, CONTACT_METHODS, type ContactBrand, type ContactLink } from '~/lib/contact-links'

function BrandMark({ brand }: { brand: ContactBrand }) {
  return (
    <svg className="contact-brand" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <use href={`/assets/contact-brands.svg#${brand}`} />
    </svg>
  )
}

function ContactEntry({ link }: { link: ContactLink }) {
  const [copyStatus, setCopyStatus] = useState<'copied' | 'manual' | null>(null)

  const copyHandle = async () => {
    if (!link.handle) return
    try {
      await navigator.clipboard.writeText(link.handle)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
    }
  }

  if (link.href?.startsWith('mailto:')) {
    return (
      <li>
        <a className="contact-copy contact-copy-entry" href={link.href} title="Open a new email">
          {link.brand && <BrandMark brand={link.brand} />}
          <span>{link.label}</span>
        </a>
      </li>
    )
  }

  if (link.href) {
    return (
      <li className="contact-social-item">
        <a className="contact-social-link" href={link.href} target="_blank" rel="me noopener noreferrer" aria-label={`Visit ${link.label}`} title={link.label}>
          {link.brand && <BrandMark brand={link.brand} />}
          <span>{link.label}</span>
        </a>
      </li>
    )
  }

  if (!link.handle) return null

  return (
    <li>
      <button type="button" className="contact-copy contact-copy-entry" onClick={copyHandle} title={`Copy ${link.label} contact`}>
        {link.brand && <BrandMark brand={link.brand} />}
        <span>{link.label}</span>
        <Icon name={copyStatus === 'copied' ? 'check' : 'copy'} />
      </button>
      <span className="contact-copy-status" role="status">
        {copyStatus === 'copied' ? `${link.label} copied.` : copyStatus === 'manual' ? 'Could not copy. Check your browser’s clipboard permissions and try again.' : ''}
      </span>
    </li>
  )
}

function ContactGroup({
  title,
  eyebrow,
  links,
  emptyMessage,
  headingLevel,
}: {
  title: string
  eyebrow: string
  links: readonly ContactLink[]
  emptyMessage: string
  headingLevel: 2 | 3
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const isSocialGroup = links.some((link) => !link.handle && link.brand && link.href?.startsWith('https://'))
  return (
    <section className={`contact-group${isSocialGroup ? ' contact-social-group' : ''}`}>
      <div className="contact-group-heading">
        <span className="contact-eyebrow">{eyebrow}</span>
        <Heading>{title}</Heading>
      </div>
      {links.length > 0 ? (
        <ul className={`contact-links${isSocialGroup ? ' contact-social-links' : ''}`}>
          {links.map((link) => <ContactEntry key={link.id} link={link} />)}
        </ul>
      ) : (
        <p className="contact-pending" role="status">{emptyMessage}</p>
      )}
    </section>
  )
}

export function ContactDetails({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  return (
    <div className="contact-page">
      <ContactGroup
        eyebrow="01 / GET IN TOUCH"
        title="Contact"
        links={CONTACT_METHODS}
        emptyMessage="Public contact details will appear here once confirmed."
        headingLevel={headingLevel}
      />
      <ContactGroup
        eyebrow="02 / ELSEWHERE"
        title="My platforms"
        links={CONTENT_ACCOUNTS}
        emptyMessage="Links to my accounts will appear here once confirmed."
        headingLevel={headingLevel}
      />
    </div>
  )
}

