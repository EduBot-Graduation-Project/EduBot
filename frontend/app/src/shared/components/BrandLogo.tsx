import logo from '@/shared/assets/logo.png'
import { cn } from '@/shared/utils/cn.util'

interface BrandLogoProps {
  className?: string
  iconClassName?: string
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <div
      aria-hidden='true'
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground p-1.5',
        className,
      )}
    >
      <img src={logo} alt='EduBot' className='size-full object-contain' />
    </div>
  )
}
