import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'

interface WelcomeHeaderProps {
  name: string
  avatar?: string | null
}

export function WelcomeHeader({ name, avatar }: WelcomeHeaderProps) {
  const firstName = name.split(' ')[0]
  const hour = new Date().getHours()

  let greeting = 'Good morning'
  if (hour >= 12 && hour < 17) greeting = 'Good afternoon'
  else if (hour >= 17) greeting = 'Good evening'

  return (
    <div className="flex items-center gap-4">
      <Avatar className="h-14 w-14 border-2 border-primary/20">
        <AvatarImage src={avatar || undefined} />
        <AvatarFallback className="text-lg bg-gradient-primary text-white">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {greeting}, {firstName}!
        </h1>
        <p className="text-muted-foreground">
          Your health journey at a glance
        </p>
      </div>
    </div>
  )
}
