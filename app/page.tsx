import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { 
  Stethoscope, 
  Target, 
  Calendar, 
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Coffee,
  BrainCircuit
} from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="h-10 w-10 rounded-xl shadow-lg shadow-[#2ba38b]/20" />
            <span className="font-bold text-xl tracking-tight">Résidanat Tracker</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link href="/auth/login">Connexion</Link>
            </Button>
            <Button asChild className="rounded-full px-6">
              <Link href="/auth/sign-up">Commencer</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-32">
          <div className="container relative z-10 mx-auto px-4 text-center">
            <div className="mx-auto max-w-4xl space-y-8">
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
                <span className="relative flex h-2 w-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Prêt pour le concours 2026
              </div>
              
              <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 pb-4">
                Maîtrisez votre <br />
                <span className="text-primary">concours de résidanat</span>
              </h1>
              
              <p className="mx-auto max-w-2xl text-xl text-muted-foreground leading-relaxed">
                Transformez la montagne du programme en un chemin structuré. 
                Une méthode éprouvée pour organiser vos 75 objectifs et garder 
                votre motivation jusqu'au jour J.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-4">
                <Button size="lg" asChild className="rounded-full h-14 px-8 text-lg shadow-xl shadow-primary/20">
                  <Link href="/auth/sign-up">
                    Lancer ma préparation
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="rounded-full h-14 px-8 text-lg">
                  <Link href="/auth/login">
                    Continuer mes révisions
                  </Link>
                </Button>
              </div>
            </div>
          </div>
          
          {/* Subtle background elements */}
          <div className="absolute top-1/2 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 opacity-10 blur-[120px] bg-primary rounded-full"></div>
        </section>

        {/* The Method Section */}
        <section className="py-24 bg-muted/50 border-y border-border/40">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div className="space-y-6">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  La méthode des <span className="text-primary">3 sessions</span>
                </h2>
                <p className="text-lg text-muted-foreground">
                  L'apprentissage médical demande de la répétition. Notre système 
                  impose un rythme de consolidation pour chaque objectif :
                </p>
                <ul className="space-y-4">
                  <li className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">1</div>
                    <div>
                      <h4 className="font-semibold text-lg">Lecture des résumés</h4>
                      <p className="text-muted-foreground">Prenez de la hauteur et comprenez les points clés du cours.</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">2</div>
                    <div>
                      <h4 className="font-semibold text-lg">Premier passage d'apprentissage</h4>
                      <p className="text-muted-foreground">Apprentissage actif et mémorisation profonde des détails.</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">3</div>
                    <div>
                      <h4 className="font-semibold text-lg">Consolidation finale</h4>
                      <p className="text-muted-foreground">Révision rapide pour ancrer les connaissances sur le long terme.</p>
                    </div>
                  </li>
                </ul>
              </div>
              <div className="relative group">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary to-blue-500 rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
                <div className="relative rounded-2xl border bg-card p-8 shadow-2xl space-y-6">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-3 w-3 rounded-full bg-red-500"></div>
                      <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">votre-progression.stats</span>
                  </div>
                  <div className="space-y-4">
                    <div className="h-4 w-full bg-muted rounded-full overflow-hidden">
                      <div className="h-full w-[65%] bg-primary animate-pulse"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="rounded-lg bg-muted/50 p-4 border">
                        <div className="text-2xl font-bold">48 / 75</div>
                        <div className="text-xs text-muted-foreground">Objectifs complétés</div>
                      </div>
                      <div className="rounded-lg bg-primary/10 p-4 border border-primary/20">
                        <div className="text-2xl font-bold text-primary">4 jours</div>
                        <div className="text-xs text-primary/70">Prochain repos</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Rewards Section */}
        <section className="py-24">
          <div className="container mx-auto px-4 text-center max-w-3xl space-y-6">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 mb-4">
              <Coffee className="h-8 w-8" />
            </div>
            <h2 className="text-3xl font-bold sm:text-4xl">Le repos n'est pas une option, <br />c'est une récompense.</h2>
            <p className="text-xl text-muted-foreground">
              Le marathon du résidanat demande de la discipline, mais aussi de la récupération. 
              Gagnez automatiquement un <strong>jour de repos complet</strong> tous les 10 objectifs 
              validés. Travaillez dur, reposez-vous mieux.
            </p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 md:grid-cols-3">
              <FeatureCard 
                icon={BrainCircuit}
                title="Structure Mentale"
                description="Visualisez vos 75 objectifs classés par spécialité. Ne perdez plus de temps à décider quoi réviser."
              />
              <FeatureCard 
                icon={Calendar}
                title="Planning Adaptatif"
                description="Une journée type de 8h optimisée, avec la flexibilité nécessaire pour les sujets plus denses."
              />
              <FeatureCard 
                icon={TrendingUp}
                title="Analyses Précises"
                description="Voyez exactement où vous en êtes. La clarté réduit l'anxiété et booste la productivité."
              />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 relative overflow-hidden">
          <div className="container relative z-10 mx-auto px-4 text-center">
            <div className="mx-auto max-w-2xl rounded-3xl bg-primary p-12 text-primary-foreground shadow-2xl shadow-primary/40">
              <h2 className="text-3xl font-bold sm:text-4xl mb-6">
                Le chemin vers l'internat commence ici.
              </h2>
              <p className="text-lg opacity-90 mb-10">
                Ne révisez pas plus dur, révisez plus intelligemment. 
                Rejoignez les étudiants qui reprennent le contrôle de leur concours.
              </p>
              <Button size="lg" variant="secondary" asChild className="rounded-full h-14 px-10 text-lg font-semibold hover:scale-105 transition-transform">
                <Link href="/auth/sign-up">
                  Créer mon compte gratuitement
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-12 bg-muted/20">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="h-6 w-6 rounded-md object-cover" />
            <span className="font-bold">Résidanat Tracker</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Conçu pour l'excellence médicale. © 2026
          </p>
          <div className="flex gap-6">
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Support</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Confidentialité</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description 
}: { 
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="group rounded-2xl border bg-card p-8 space-y-4 hover:border-primary/50 transition-colors shadow-sm hover:shadow-md">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-bold text-xl">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}

