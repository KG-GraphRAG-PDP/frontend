import { ICON_PATHS, type IconName } from './icons'

interface IconProps {
  name: IconName
  size?: number
  className?: string
  title?: string
}

export function Icon({ name, size = 20, className, title }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      // Isi path berasal dari konstanta statis di icons.ts, bukan input pengguna.
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  )
}
