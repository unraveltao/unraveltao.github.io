export type ContactBrand = 'bilibili' | 'zhihu' | 'github' | 'qq' | 'wechat'

export type ContactLink = {
  id: string
  label: string
  href?: string
  handle?: string
  copyOnly?: boolean
  note?: string
  brand?: ContactBrand
}

/** Add only public contact details the author has explicitly approved. */
export const CONTACT_METHODS: readonly ContactLink[] = [
  {
    id: 'qq',
    label: 'QQ',
    brand: 'qq',
    handle: '1664236873',
    copyOnly: true,
  },
  {
    id: 'wechat',
    label: 'WeChat',
    brand: 'wechat',
    handle: 'unravel_tom',
    note: 'Copy the WeChat ID and search for it in WeChat to add me.',
  },
]

/** Public content and social accounts belong here once their URLs are confirmed. */
export const CONTENT_ACCOUNTS: readonly ContactLink[] = [
  { id: 'bilibili', label: 'Bilibili', href: 'https://space.bilibili.com/510983368', brand: 'bilibili' },
  { id: 'zhihu', label: 'Zhihu', href: 'https://www.zhihu.com/people/31-45-52-26-68-20', brand: 'zhihu' },
  { id: 'github', label: 'GitHub', href: 'https://github.com/unraveltao', brand: 'github' },
]

