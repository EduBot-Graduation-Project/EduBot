import logo from '../assets/logo.png'

interface BrandLogoProps {
  className?: string
  iconClassName?: string
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <div
      aria-hidden='true'
      className={[
        'flex shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground p-1.5 size-8',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <img src={logo} alt='EduBot' className='size-full object-contain' />
    </div>
  )
}
