'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { User, Mail, Calendar, Target, Award, Loader2 } from 'lucide-react'

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function fetchProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        setProfile(data)
        setDisplayName(data?.display_name || '')
      }
      setLoading(false)
    }
    fetchProfile()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { error } = await supabase
        .from('profiles')
        .update({ display_name: displayName })
        .eq('id', user.id)
      
      if (error) toast.error("Erreur lors de la mise à jour")
      else toast.success("Profil mis à jour !")
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight">Mon Profil</h1>
        <p className="text-muted-foreground">Gère tes informations personnelles et tes objectifs.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Info Card */}
        <Card className="md:col-span-2 border-primary/10 shadow-lg rounded-3xl overflow-hidden">
          <CardHeader className="bg-primary/5 border-b border-primary/10">
            <CardTitle className="text-xl flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Informations Générales
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email (Non modifiable)</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="email" 
                  value={profile?.email || ''} 
                  disabled 
                  className="pl-10 rounded-xl bg-muted/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Nom d'affichage</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="name" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="pl-10 rounded-xl focus-visible:ring-primary"
                  placeholder="Ton nom"
                />
              </div>
            </div>

            <Button 
              onClick={handleSave} 
              disabled={saving}
              className="w-full sm:w-auto px-8 rounded-xl font-bold bg-primary hover:bg-primary/90 transition-all active:scale-95"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Enregistrer les modifications
            </Button>
          </CardContent>
        </Card>

        {/* Stats Card */}
        <Card className="border-primary/10 shadow-lg rounded-3xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              Succès
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-3 rounded-2xl">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-bold uppercase">Objectifs Validés</p>
                <p className="text-2xl font-black">{profile?.total_objectives_completed || 0}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-orange-100 p-3 rounded-2xl">
                <Calendar className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-bold uppercase">Assiduité (Streak)</p>
                <p className="text-2xl font-black">{profile?.current_streak || 0} jours</p>
              </div>
            </div>

            <div className="pt-4 border-t border-primary/10">
              <p className="text-xs text-muted-foreground italic leading-relaxed">
                "Chaque page lue est une étape de plus vers ton succès au Résidanat."
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
