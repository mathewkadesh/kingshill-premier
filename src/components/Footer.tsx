import { Storefront, Phone, Envelope, MapPin, Clock } from '@phosphor-icons/react'
import { Separator } from '@/components/ui/separator'

interface FooterProps {
  onPolicyClick: (policy: 'terms' | 'privacy' | 'refund' | 'allergy') => void
}

export function Footer({ onPolicyClick }: FooterProps) {
  return (
    <footer className="bg-primary text-primary-foreground mt-16">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Storefront size={28} weight="fill" />
              <h3 className="text-xl font-bold">Kingshill Mart</h3>
            </div>
            <p className="text-sm text-primary-foreground/80 mb-4">
              Your neighborhood corner shop, now online. Quality products, convenient collection.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3 text-sm">
              <a href="tel:+441453123456" className="flex items-center gap-2 hover:underline text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                <Phone size={16} weight="bold" />
                +44 1453 123 456
              </a>
              <a href="tel:+447700900123" className="flex items-center gap-2 hover:underline text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                <Phone size={16} weight="bold" />
                +44 7700 900 123 (Manager)
              </a>
              <a href="mailto:hello@kingshillmart.co.uk" className="flex items-center gap-2 hover:underline text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                <Envelope size={16} weight="bold" />
                hello@kingshillmart.co.uk
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Visit Us</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2 text-primary-foreground/80">
                <MapPin size={16} weight="bold" className="mt-1 flex-shrink-0" />
                <div>
                  <p>123 Kingshill Avenue</p>
                  <p>Nailsworth, Stroud</p>
                  <p>GL6 0AA, UK</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-primary-foreground/80">
                <Clock size={16} weight="bold" className="mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium text-primary-foreground">Collection Hours:</p>
                  <p>4:00 PM - 10:00 PM</p>
                  <p>Every Day</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Policies & Info</h4>
            <div className="space-y-2 text-sm">
              <button 
                onClick={() => onPolicyClick('terms')} 
                className="block hover:underline text-primary-foreground/80 hover:text-primary-foreground transition-colors text-left"
              >
                Terms & Conditions
              </button>
              <button 
                onClick={() => onPolicyClick('privacy')} 
                className="block hover:underline text-primary-foreground/80 hover:text-primary-foreground transition-colors text-left"
              >
                Privacy Policy
              </button>
              <button 
                onClick={() => onPolicyClick('refund')} 
                className="block hover:underline text-primary-foreground/80 hover:text-primary-foreground transition-colors text-left"
              >
                Refund & Cancellation
              </button>
              <button 
                onClick={() => onPolicyClick('allergy')} 
                className="block hover:underline text-primary-foreground/80 hover:text-primary-foreground transition-colors text-left"
              >
                Allergy Information
              </button>
            </div>
          </div>
        </div>

        <Separator className="my-8 bg-primary-foreground/20" />

        <div className="text-center text-sm text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} Kingshill Mart. All rights reserved.</p>
          <p className="mt-1">
            Need help picking up your order? Call us on <a href="tel:+441453123456" className="underline hover:text-primary-foreground">+44 1453 123 456</a>
          </p>
        </div>
      </div>
    </footer>
  )
}
