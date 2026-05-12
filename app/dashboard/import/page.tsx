'use client'
// Force rebuild

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, FileType, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

export default function ImportPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight">Importation</h1>
        <p className="text-muted-foreground">Importe tes propres objectifs ou tes données de révision.</p>
      </div>

      <Card className="border-primary/10 shadow-lg rounded-3xl border-2 border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-6">
          <div className="bg-primary/10 p-6 rounded-full shadow-inner">
            <Upload className="h-12 w-12 text-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold">Glisse ton fichier CSV ou JSON ici</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Le format doit respecter la structure des objectifs du Résidanat.
            </p>
          </div>
          <Button className="rounded-xl px-8 font-bold gap-2">
            <FileType className="h-4 w-4" />
            Sélectionner un fichier
          </Button>
          
          <div className="pt-8 flex items-center gap-2 text-warning text-sm font-medium">
            <AlertCircle className="h-4 w-4" />
            Fonctionnalité en cours de développement
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
