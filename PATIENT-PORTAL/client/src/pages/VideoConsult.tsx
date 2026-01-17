import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Phone,
  PhoneOff,
  MonitorUp,
  MessageSquare,
  Settings,
  Users,
  Shield,
  User,
  Clock,
  FileText,
  Maximize,
  Minimize,
  MoreVertical,
} from 'lucide-react'

type CallState = 'connecting' | 'ringing' | 'connected' | 'ended'

const mockDoctor = {
  id: '1',
  name: 'Dr. Rajesh Patel',
  specialty: 'Interventional Cardiologist',
  hospital: 'Apollo Hospital, Chennai',
  isVerified: true,
}

export default function VideoConsult() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [callState, setCallState] = useState<CallState>('connecting')
  const [callDuration, setCallDuration] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showChat, setShowChat] = useState(false)

  // Simulate connection
  useEffect(() => {
    const timer = setTimeout(() => {
      setCallState('ringing')
      setTimeout(() => setCallState('connected'), 2000)
    }, 1500)
    return () => clearTimeout(timer)
  }, [])

  // Call duration timer
  useEffect(() => {
    if (callState !== 'connected') return
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [callState])

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleEndCall = () => {
    setCallState('ended')
    setTimeout(() => navigate(`/messages/${id}`), 2000)
  }

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col animate-fade-in">
      {/* Video Area */}
      <div className="flex-1 relative bg-muted">
        {/* Remote Video (Doctor) */}
        <div className="absolute inset-0 flex items-center justify-center">
          {callState === 'connecting' && (
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
                <User className="h-12 w-12 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Connecting...</h2>
              <p className="text-muted-foreground">Establishing secure connection</p>
            </div>
          )}

          {callState === 'ringing' && (
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Avatar className="h-20 w-20">
                  <AvatarFallback>
                    <User className="h-10 w-10" />
                  </AvatarFallback>
                </Avatar>
              </div>
              <h2 className="text-xl font-semibold mb-2">{mockDoctor.name}</h2>
              <p className="text-muted-foreground mb-4">{mockDoctor.specialty}</p>
              <div className="flex items-center justify-center gap-2 text-warning">
                <Clock className="h-4 w-4 animate-pulse" />
                <span>Ringing...</span>
              </div>
            </div>
          )}

          {callState === 'connected' && (
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20 flex items-center justify-center">
              {/* Placeholder for actual video stream */}
              <div className="text-center">
                <Avatar className="h-32 w-32 mx-auto mb-4">
                  <AvatarFallback className="text-4xl">
                    <User className="h-16 w-16" />
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-semibold text-white">{mockDoctor.name}</h2>
                <p className="text-white/70">{mockDoctor.specialty}</p>
              </div>
            </div>
          )}

          {callState === 'ended' && (
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                <PhoneOff className="h-12 w-12 text-destructive" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Call Ended</h2>
              <p className="text-muted-foreground">Duration: {formatDuration(callDuration)}</p>
            </div>
          )}
        </div>

        {/* Local Video (Self) */}
        {callState === 'connected' && (
          <div className="absolute bottom-4 right-4 w-40 h-28 bg-muted-foreground/20 rounded-lg overflow-hidden border-2 border-background shadow-lg">
            {isVideoOff ? (
              <div className="w-full h-full flex items-center justify-center bg-muted">
                <VideoOff className="h-8 w-8 text-muted-foreground" />
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10">
                <User className="h-8 w-8 text-primary" />
              </div>
            )}
          </div>
        )}

        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/50 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={() => navigate(`/messages/${id}`)}
              >
                <Phone className="h-5 w-5" />
              </Button>
              {callState === 'connected' && (
                <div className="flex items-center gap-2">
                  <Badge variant="destructive" className="gap-1 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-white" />
                    Live
                  </Badge>
                  <span className="text-white font-medium">{formatDuration(callDuration)}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="verified" className="gap-1 bg-success/20 text-success border-success/30">
                <Shield className="h-3 w-3" />
                Encrypted
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={() => setIsFullscreen(!isFullscreen)}
              >
                {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Chat Panel */}
        {showChat && callState === 'connected' && (
          <div className="absolute top-16 right-4 bottom-36 w-80 bg-background rounded-lg shadow-xl border overflow-hidden">
            <div className="p-3 border-b flex items-center justify-between">
              <h3 className="font-semibold">Chat</h3>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowChat(false)}>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-4 h-full overflow-auto">
              <p className="text-sm text-muted-foreground text-center">
                Send messages during the consultation
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      {callState !== 'ended' && (
        <div className="bg-background border-t p-6">
          <div className="flex items-center justify-center gap-4">
            <Button
              variant={isMuted ? 'destructive' : 'outline'}
              size="lg"
              className="rounded-full h-14 w-14"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </Button>

            <Button
              variant={isVideoOff ? 'destructive' : 'outline'}
              size="lg"
              className="rounded-full h-14 w-14"
              onClick={() => setIsVideoOff(!isVideoOff)}
            >
              {isVideoOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="rounded-full h-14 w-14"
              disabled={callState !== 'connected'}
            >
              <MonitorUp className="h-6 w-6" />
            </Button>

            <Button
              variant={showChat ? 'secondary' : 'outline'}
              size="lg"
              className="rounded-full h-14 w-14"
              onClick={() => setShowChat(!showChat)}
              disabled={callState !== 'connected'}
            >
              <MessageSquare className="h-6 w-6" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="rounded-full h-14 w-14"
              disabled={callState !== 'connected'}
            >
              <FileText className="h-6 w-6" />
            </Button>

            <Button
              variant="destructive"
              size="lg"
              className="rounded-full h-14 w-14"
              onClick={handleEndCall}
            >
              <PhoneOff className="h-6 w-6" />
            </Button>
          </div>

          {callState === 'connected' && (
            <div className="flex items-center justify-center gap-4 mt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Shield className="h-4 w-4" />
                HIPAA Compliant
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                1:1 Session
              </span>
            </div>
          )}
        </div>
      )}

      {/* Post-Call Summary */}
      {callState === 'ended' && (
        <div className="bg-background border-t p-6">
          <div className="max-w-md mx-auto text-center">
            <h3 className="font-semibold mb-2">Consultation Summary</h3>
            <p className="text-sm text-muted-foreground mb-4">
              A summary of your consultation will be available shortly.
            </p>
            <div className="flex gap-4">
              <Button variant="outline" className="flex-1" asChild>
                <Link to={`/messages/${id}`}>Back to Chat</Link>
              </Button>
              <Button className="flex-1">View Summary</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
