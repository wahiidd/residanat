'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  Bell, 
  Moon, 
  Shield, 
  Eye, 
  Smartphone,
  Trash2,
  AlertTriangle
} from 'lucide-react'

export default function SettingsPage() {
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(true)
  const [publicProfile, setPublicProfile] = useState(false)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight">Paramètres</h1>
        <p className="text-muted-foreground">Personnalise ton expérience sur Residanat Tracker.</p>
      </div>

      <div className="grid gap-6">
        {/* App Settings */}
        <Card className="border-primary/10 shadow-lg rounded-3xl">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              Préférences de l'application
            </CardTitle>
            <CardDescription>Gère l'apparence et les notifications.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/50">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Moon className="h-4 w-4 text-primary" />
                  <Label className="text-base font-bold">Mode Sombre</Label>
                </div>
                <p className="text-sm text-muted-foreground">Utilise le thème sombre pour reposer tes yeux.</p>
              </div>
              <Switch checked={darkMode} onCheckedChange={setDarkMode} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/50">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-primary" />
                  <Label className="text-base font-bold">Notifications Rappel</Label>
                </div>
                <p className="text-sm text-muted-foreground">Reçois un rappel à 18h si tes cours ne sont pas finis.</p>
              </div>
              <Switch checked={notifications} onCheckedChange={setNotifications} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/50">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-primary" />
                  <Label className="text-base font-bold">Profil Public</Label>
                </div>
                <p className="text-sm text-muted-foreground">Permet aux autres de voir ta progression (Bêta).</p>
              </div>
              <Switch checked={publicProfile} onCheckedChange={setPublicProfile} />
            </div>
          </CardContent>
        </Card>

        {/* Security / Account */}
        <Card className="border-destructive/10 shadow-lg rounded-3xl border-2">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 text-destructive">
              <Shield className="h-5 w-5" />
              Zone de Danger
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-destructive/5 border border-destructive/10">
              <div className="space-y-0.5">
                <Label className="text-base font-bold text-destructive">Réinitialiser tout le plan</Label>
                <p className="text-sm text-muted-foreground">Supprime ton calendrier actuel et recommence à zéro.</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-xl border-destructive text-destructive hover:bg-destructive hover:text-white font-bold transition-all">
                Réinitialiser
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-destructive/5 border border-destructive/10">
              <div className="space-y-0.5">
                <Label className="text-base font-bold text-destructive">Supprimer mon compte</Label>
                <p className="text-sm text-muted-foreground">Action irréversible. Toutes tes données seront perdues.</p>
              </div>
              <Button variant="destructive" size="sm" className="rounded-xl font-bold bg-destructive hover:bg-destructive/90 transition-all active:scale-95">
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center pt-4">
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <AlertTriangle className="h-3 w-3 text-warning" />
          Certaines options sont en cours de développement.
        </p>
      </div>
    </div>
  )
}
