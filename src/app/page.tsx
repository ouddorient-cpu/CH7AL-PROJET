'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ShoppingBasket, Globe } from 'lucide-react';
import { useState } from 'react';

export default function LandingPage() {

  const imageUrl = "https://res.cloudinary.com/dofkfe005/image/upload/v1766177569/bc77d369-42b5-430a-a8f3-9f80416f6b00_gulnuk.png";
  const [language, setLanguage] = useState('FR');

  return (
    <div className="relative min-h-screen w-full bg-background flex flex-col items-center justify-center p-4">
      
      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-20 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-md">
              <ShoppingBasket className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Ch7al</span>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                <span>{language}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setLanguage('FR')}>Français</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLanguage('AR')}>العربية</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLanguage('EN')}>English</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center text-center max-w-lg w-full">
        <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl mb-8">
            <Image
                src={imageUrl}
                alt="Scène de marché marocain"
                data-ai-hint="moroccan souk"
                width={600}
                height={400}
                className="w-full h-full object-cover"
                priority
            />
        </div>

        <h1 className="text-4xl font-bold mb-4">
            Bienvenue sur Ch7al
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto mb-8">
            Trouvez les meilleurs prix dans votre quartier. Rejoignez la communauté pour économiser ensemble !
        </p>

        <div className="w-full max-w-xs space-y-3">
            <Link href="/auth" passHref>
                <Button size="lg" className="w-full h-14 text-lg">
                    S'inscrire
                </Button>
            </Link>
             <Link href="/auth" passHref>
                <Button size="lg" variant="outline" className="w-full h-14 text-lg bg-card">
                    Se connecter
                </Button>
            </Link>
        </div>

        <p className="text-xs text-muted-foreground mt-8 max-w-xs">
            En continuant, vous acceptez nos <Link href="#" className="underline">Conditions</Link> et notre <Link href="#" className="underline">Politique de confidentialité</Link>.
        </p>
      </main>
    </div>
  );
}
