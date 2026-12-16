import Link from "next/link"
import type { SVGProps } from "react"
import { Mail, MapPin, Phone } from "lucide-react"

import { BrandLogo } from "@/components/layout/BrandLogo"
import { CROP_CATEGORIES } from "@/lib/constants"

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
] as const

const CONTACT_ITEMS = [
  {
    icon: Mail,
    label: "hello@krishihaat.com",
    href: "mailto:hello@krishihaat.com",
  },
  { icon: Phone, label: "+880 1712-345678", href: "tel:+8801712345678" },
  { icon: MapPin, label: "Banani, Dhaka 1213, Bangladesh", href: null },
] as const

const SOCIAL_LINKS = [
  { href: "https://x.com", label: "KrishiHaat on X" },
  { href: "https://facebook.com", label: "KrishiHaat on Facebook" },
  { href: "https://instagram.com", label: "KrishiHaat on Instagram" },
  { href: "https://youtube.com", label: "KrishiHaat on YouTube" },
] as const

function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M13.5 21.5v-8h2.7l.4-3.1h-3.1V8.4c0-.9.3-1.5 1.6-1.5h1.6V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.5v3.1h2.8v8h3.2z" />
    </svg>
  )
}

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function YouTubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
      {...props}
    >
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.2 9.4v5.2l4.6-2.6z" fill="currentColor" stroke="none" />
    </svg>
  )
}

const SOCIAL_ICONS = [XIcon, FacebookIcon, InstagramIcon, YouTubeIcon]

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="font-heading text-base font-semibold">{children}</h3>
}

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-background">
      <div className="section-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="max-w-sm">
          <BrandLogo />
          <p className="mt-4 text-sm text-muted-foreground">
            Pre-order the harvest, pay a fair price and get it fresh — straight
            from verified farmer groups across Bangladesh.
          </p>
          <div className="mt-5 flex gap-3">
            {SOCIAL_LINKS.map((link, index) => {
              const Icon = SOCIAL_ICONS[index]
              return (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="size-4" />
                </a>
              )
            })}
          </div>
        </div>

        <div>
          <FooterHeading>Quick Links</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <FooterHeading>Crop Categories</FooterHeading>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {CROP_CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/batches?category=${encodeURIComponent(category)}`}
                  className="transition-colors hover:text-primary"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <FooterHeading>Contact</FooterHeading>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {CONTACT_ITEMS.map((item) => {
              const content = (
                <span className="flex items-start gap-2.5">
                  <item.icon
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  <span className="transition-colors group-hover:text-primary">
                    {item.label}
                  </span>
                </span>
              )
              return (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="group transition-colors hover:text-primary"
                    >
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="section-container flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:text-sm">
          <p>© {year} KrishiHaat. All rights reserved.</p>
          <p>Farm-to-home harvest pre-orders · Bangladesh</p>
        </div>
      </div>
    </footer>
  )
}
