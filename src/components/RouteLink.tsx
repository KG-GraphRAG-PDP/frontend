import type { ComponentPropsWithoutRef } from 'react'

interface RouteLinkProps extends Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'onClick'> {
  href: string
  onNavigate: (href: string) => void
}

export function RouteLink({ href, onNavigate, ...props }: RouteLinkProps) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        if (props.download !== undefined || (props.target && props.target !== '_self')) return
        event.preventDefault()
        onNavigate(href)
      }}
    />
  )
}
