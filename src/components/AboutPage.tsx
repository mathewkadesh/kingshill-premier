import { Storefront, Users, Trophy, Heart, Clock, MapPin } from '@phosphor-icons/react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

interface AboutPageProps {
  onBackToShop: () => void
}

export function AboutPage({ onBackToShop }: AboutPageProps) {
  const certifications = [
    {
      name: 'Food Safety Level 5',
      issuer: 'Chartered Institute of Environmental Health',
      year: '2021',
      icon: '🏆'
    },
    {
      name: 'Alcohol Licensing Certificate',
      issuer: 'UK Government Licensing Authority',
      year: '2020',
      icon: '📜'
    },
    {
      name: 'Excellence in Retail Award',
      issuer: 'British Independent Retailers Association',
      year: '2022',
      icon: '⭐'
    },
    {
      name: 'Environmental Business Certificate',
      issuer: 'Green Business Network',
      year: '2023',
      icon: '🌿'
    }
  ]

  const staff = [
    {
      name: 'Rajesh Patel',
      role: 'Owner & Founder',
      description: 'Visionary entrepreneur with 20 years of retail experience',
      icon: '👨‍💼'
    },
    {
      name: 'Priya Patel',
      role: 'Co-Owner',
      description: 'Operations specialist ensuring exceptional customer service',
      icon: '👩‍💼'
    },
    {
      name: 'Sarah Thompson',
      role: 'Store Manager',
      description: '10 years of retail management expertise',
      icon: '👩'
    },
    {
      name: 'Mohammed Ahmed',
      role: 'Assistant Manager',
      description: 'Customer service champion and inventory specialist',
      icon: '👨'
    },
    {
      name: 'Emily Roberts',
      role: 'Senior Sales Associate',
      description: 'Friendly face helping customers for over 5 years',
      icon: '👩‍🦰'
    },
    {
      name: 'James Wilson',
      role: 'Sales Associate',
      description: 'Product knowledge expert and community enthusiast',
      icon: '👨‍🦱'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 mb-6">
              <Storefront size={48} weight="bold" className="text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">About Kingshill Premier</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Your trusted neighbourhood convenience store serving the community since 2020
            </p>
          </div>

          <Card className="mb-8 border-2">
            <CardContent className="p-8 md:p-10">
              <div className="flex items-start gap-4 mb-6">
                <div className="text-5xl">📖</div>
                <div>
                  <h2 className="text-2xl font-bold mb-4">Our Story</h2>
                  <div className="space-y-4 text-muted-foreground leading-relaxed">
                    <p>
                      In the midst of the 2020 pandemic, when communities needed local support more than ever, 
                      <strong className="text-foreground"> Rajesh and Priya Patel</strong> opened the doors of Kingshill Premier Store 
                      with a simple mission: to serve their neighbours with quality products, exceptional service, and genuine care.
                    </p>
                    <p>
                      What began as a modest corner shop quickly became the heart of the Kingshill community. Rajesh, 
                      drawing from his two decades of retail experience across London, envisioned more than just a 
                      convenience store—he wanted to create a welcoming space where every customer felt like family.
                    </p>
                    <p>
                      Priya, with her background in operations and customer service, brought organizational excellence 
                      and an unwavering commitment to customer satisfaction. Together, they built a store that combines 
                      traditional neighbourhood charm with modern convenience.
                    </p>
                    <p>
                      From our humble beginnings in March 2020, we've grown into a trusted destination for fresh groceries, 
                      essential household items, and quality products. We pioneered Click & Collect services in our area, 
                      making it easier than ever for busy families to get what they need, when they need it.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8 border-2">
            <CardContent className="p-8 md:p-10">
              <div className="flex items-start gap-4 mb-6">
                <Heart size={40} weight="fill" className="text-primary flex-shrink-0" />
                <div>
                  <h2 className="text-2xl font-bold mb-4">Our Values</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                        <span className="text-2xl">🤝</span>
                        Community First
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        We're more than a store—we're your neighbours, committed to supporting local families and businesses.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                        <span className="text-2xl">✨</span>
                        Quality Guaranteed
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Every product is carefully selected to meet our high standards for freshness and value.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                        <span className="text-2xl">🌱</span>
                        Sustainability
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        We actively reduce waste, support local suppliers, and minimize our environmental footprint.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                        <span className="text-2xl">💚</span>
                        Service Excellence
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Your satisfaction drives everything we do, from stocking shelves to greeting you with a smile.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Trophy size={32} weight="bold" className="text-primary" />
              <h2 className="text-3xl font-bold">Certifications & Awards</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {certifications.map((cert, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="text-4xl">{cert.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-bold text-lg leading-tight">{cert.name}</h3>
                          <Badge variant="secondary" className="flex-shrink-0">{cert.year}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Users size={32} weight="bold" className="text-primary" />
              <h2 className="text-3xl font-bold">Meet Our Team</h2>
            </div>
            <p className="text-muted-foreground mb-6">
              The friendly faces behind Kingshill Premier, dedicated to serving you with excellence every day
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {staff.map((member, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="text-6xl mb-4">{member.icon}</div>
                    <h3 className="font-bold text-lg mb-1">{member.name}</h3>
                    <Badge variant="secondary" className="mb-3">{member.role}</Badge>
                    <p className="text-sm text-muted-foreground">{member.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <Card className="mb-8 bg-primary/5 border-primary/20">
            <CardContent className="p-8 md:p-10">
              <div className="flex items-start gap-4">
                <div className="text-5xl">🎯</div>
                <div>
                  <h2 className="text-2xl font-bold mb-4">Looking Forward</h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    As we continue to grow, our commitment remains unchanged: to be the convenience store that Kingshill 
                    can rely on. We're constantly improving our services, expanding our product range based on your feedback, 
                    and finding new ways to serve you better.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Thank you for being part of our journey. Whether you've been shopping with us since day one or you're 
                    visiting for the first time, we're grateful to serve you and your family.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl p-8 md:p-10 text-center">
            <h2 className="text-2xl font-bold mb-3">Visit Us Today</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Experience the difference of shopping local. We're here to serve you with a smile, quality products, 
              and the convenience you deserve.
            </p>
            <div className="flex flex-wrap gap-4 justify-center mb-6">
              <div className="flex items-center gap-2 text-sm">
                <Clock size={20} className="text-primary" weight="bold" />
                <span>Open Daily 6:00 AM - 10:00 PM</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin size={20} className="text-primary" weight="bold" />
                <span>123 High Street, Kingshill</span>
              </div>
            </div>
            <Button onClick={onBackToShop} size="lg" className="font-semibold">
              Start Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
