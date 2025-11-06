import { Phone, Envelope, MapPin, Clock, InstagramLogo, FacebookLogo } from '@phosphor-icons/react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface ContactPageProps {
  onBackToShop: () => void
}

export function ContactPage({ onBackToShop }: ContactPageProps) {
  const contactDetails = [
    {
      icon: <Phone size={24} weight="bold" className="text-primary" />,
      title: 'Store Phone',
      value: '+44 1453 123 456',
      description: 'Main store line - Open during business hours',
      link: 'tel:+441453123456'
    },
    {
      icon: <Phone size={24} weight="bold" className="text-primary" />,
      title: 'Store Manager',
      value: '+44 7700 900 123',
      description: 'Sarah Thompson - For urgent inquiries',
      link: 'tel:+447700900123'
    },
    {
      icon: <Envelope size={24} weight="bold" className="text-primary" />,
      title: 'Email',
      value: 'info@kingshillpremier.co.uk',
      description: 'We respond within 24 hours',
      link: 'mailto:info@kingshillpremier.co.uk'
    }
  ]

  const openingHours = [
    { day: 'Monday - Saturday', hours: '6:00 AM - 10:00 PM' },
    { day: 'Sunday', hours: '7:00 AM - 9:00 PM' },
    { day: 'Bank Holidays', hours: '8:00 AM - 8:00 PM' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 mb-6">
              <Phone size={48} weight="bold" className="text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Get In Touch</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We're here to help! Reach out to us anytime for questions, feedback, or assistance
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {contactDetails.map((contact, index) => (
              <Card key={index} className="hover:shadow-lg transition-all hover:border-primary/50">
                <CardContent className="p-6 text-center">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 mb-4">
                    {contact.icon}
                  </div>
                  <h3 className="font-bold text-lg mb-2">{contact.title}</h3>
                  <a 
                    href={contact.link}
                    className="text-primary font-semibold hover:underline block mb-2"
                  >
                    {contact.value}
                  </a>
                  <p className="text-sm text-muted-foreground">{contact.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <Card className="border-2">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <MapPin size={32} weight="bold" className="text-primary" />
                  <h2 className="text-2xl font-bold">Visit Our Store</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Address</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Kingshill Premier Store<br />
                      123 High Street<br />
                      Kingshill, Dursley<br />
                      Gloucestershire, GL11 2AA<br />
                      United Kingdom
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <h3 className="font-semibold mb-2">Directions</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Located in the heart of Kingshill, just off the main High Street. 
                      Free parking available on nearby streets. We're a 2-minute walk from 
                      the Kingshill bus stop and 10 minutes from Dursley town centre.
                    </p>
                  </div>
                  <Button variant="outline" className="w-full" asChild>
                    <a 
                      href="https://maps.google.com/?q=Kingshill+Premier+Store+Dursley" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <MapPin size={18} className="mr-2" />
                      Open in Google Maps
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Clock size={32} weight="bold" className="text-primary" />
                  <h2 className="text-2xl font-bold">Opening Hours</h2>
                </div>
                <div className="space-y-4 mb-6">
                  {openingHours.map((schedule, index) => (
                    <div key={index} className="flex justify-between items-center py-3 border-b last:border-0">
                      <span className="font-medium">{schedule.day}</span>
                      <span className="text-muted-foreground">{schedule.hours}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <p className="text-sm">
                    <strong className="text-primary">Click & Collect Available:</strong><br />
                    <span className="text-muted-foreground">
                      Order online anytime and select your preferred collection slot during our opening hours
                    </span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-8 border-2">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-center">Management Team</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-5xl mb-3">👨‍💼</div>
                  <h3 className="font-bold text-lg mb-1">Rajesh Patel</h3>
                  <p className="text-sm text-muted-foreground mb-2">Owner & Founder</p>
                  <a 
                    href="mailto:rajesh@kingshillpremier.co.uk" 
                    className="text-sm text-primary hover:underline"
                  >
                    rajesh@kingshillpremier.co.uk
                  </a>
                </div>
                <div className="text-center">
                  <div className="text-5xl mb-3">👩‍💼</div>
                  <h3 className="font-bold text-lg mb-1">Priya Patel</h3>
                  <p className="text-sm text-muted-foreground mb-2">Co-Owner</p>
                  <a 
                    href="mailto:priya@kingshillpremier.co.uk" 
                    className="text-sm text-primary hover:underline"
                  >
                    priya@kingshillpremier.co.uk
                  </a>
                </div>
                <div className="text-center">
                  <div className="text-5xl mb-3">👩</div>
                  <h3 className="font-bold text-lg mb-1">Sarah Thompson</h3>
                  <p className="text-sm text-muted-foreground mb-2">Store Manager</p>
                  <a 
                    href="tel:+447700900123" 
                    className="text-sm text-primary hover:underline"
                  >
                    +44 7700 900 123
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-center">Connect With Us</h2>
              <p className="text-center text-muted-foreground mb-6">
                Follow us on social media for the latest updates, special offers, and community news
              </p>
              <div className="flex gap-4 justify-center">
                <Button variant="outline" size="lg" className="gap-2" asChild>
                  <a href="https://facebook.com/kingshillpremier" target="_blank" rel="noopener noreferrer">
                    <FacebookLogo size={24} weight="fill" />
                    Facebook
                  </a>
                </Button>
                <Button variant="outline" size="lg" className="gap-2" asChild>
                  <a href="https://instagram.com/kingshillpremier" target="_blank" rel="noopener noreferrer">
                    <InstagramLogo size={24} weight="fill" />
                    Instagram
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl p-8 md:p-10 text-center mt-8">
            <h2 className="text-2xl font-bold mb-3">Have Questions?</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Our friendly team is always ready to help. Whether you need product information, 
              want to provide feedback, or have any concerns, we're just a call or click away.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" asChild>
                <a href="tel:+441453123456">
                  <Phone size={20} className="mr-2" />
                  Call Us Now
                </a>
              </Button>
              <Button variant="outline" size="lg" onClick={onBackToShop}>
                Start Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
