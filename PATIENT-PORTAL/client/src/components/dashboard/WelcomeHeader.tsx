import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import { Sun, Moon, CloudSun, Sparkles, TrendingUp, Bell } from 'lucide-react'

interface WelcomeHeaderProps {
  name: string
  avatar?: string | null
  healthScore?: number
  notificationCount?: number
}

const healthTips = [
  "Stay hydrated - drink at least 8 glasses of water today",
  "A 20-minute walk can boost your mood and energy",
  "Remember to take a break and stretch every hour",
  "Getting 7-8 hours of sleep improves immune function",
  "Start your day with a healthy breakfast",
  "Practice deep breathing for 5 minutes to reduce stress",
  "Include colorful vegetables in your meals today",
  "Take your medications on time for best results"
]

export function WelcomeHeader({
  name,
  avatar,
  healthScore = 0,
  notificationCount = 0
}: WelcomeHeaderProps) {
  const firstName = name.split(' ')[0]
  const now = new Date()
  const hour = now.getHours()

  // Determine greeting and icon based on time
  let greeting = 'Good morning'
  let GreetingIcon = Sun
  let greetingColor = 'text-amber-500'

  if (hour >= 5 && hour < 12) {
    greeting = 'Good morning'
    GreetingIcon = Sun
    greetingColor = 'text-amber-500'
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Good afternoon'
    GreetingIcon = CloudSun
    greetingColor = 'text-orange-500'
  } else {
    greeting = 'Good evening'
    GreetingIcon = Moon
    greetingColor = 'text-indigo-400'
  }

  // Get daily health tip based on day of year for consistency
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000)
  const dailyTip = healthTips[dayOfYear % healthTips.length]

  // Format today's date
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/8 via-primary/4 to-transparent border border-primary/10 p-6">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/4" />

      <div className="relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          {/* Left side - Greeting and user info */}
          <div className="flex items-start gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16 border-2 border-white shadow-lg">
                <AvatarImage src={avatar || undefined} />
                <AvatarFallback className="text-xl bg-gradient-primary text-white font-semibold">
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>
              {healthScore >= 80 && (
                <div className="absolute -bottom-1 -right-1 bg-success text-white rounded-full p-1">
                  <TrendingUp className="h-3 w-3" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <GreetingIcon className={`h-5 w-5 ${greetingColor}`} />
                <span className="text-sm font-medium text-muted-foreground">{formattedDate}</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
                {greeting}, {firstName}!
              </h1>
              <p className="text-muted-foreground mt-1">
                Your health journey continues. Let's make today count.
              </p>
            </div>
          </div>

          {/* Right side - Quick status */}
          <div className="flex items-center gap-3">
            {notificationCount > 0 && (
              <div className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border/60 shadow-sm">
                <Bell className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{notificationCount} new</span>
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center font-bold">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              </div>
            )}

            {healthScore > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border/60 shadow-sm">
                <div className={`h-2.5 w-2.5 rounded-full ${
                  healthScore >= 80 ? 'bg-success status-online-glow' :
                  healthScore >= 60 ? 'bg-primary' :
                  healthScore >= 40 ? 'bg-warning' : 'bg-destructive'
                }`} />
                <span className="text-sm font-medium">Health Score: {healthScore}</span>
              </div>
            )}
          </div>
        </div>

        {/* Daily Health Tip */}
        <div className="mt-5 flex items-start gap-3 p-4 rounded-xl bg-card/80 border border-border/40 backdrop-blur-sm">
          <div className="flex-shrink-0 p-2 rounded-lg bg-gradient-primary">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Daily Health Tip</p>
            <p className="text-sm text-foreground">{dailyTip}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
