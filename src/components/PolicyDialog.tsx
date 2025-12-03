import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

type PolicyType = 'terms' | 'privacy' | 'refund' | 'allergy'

interface PolicyDialogProps {
  open: boolean
  onClose: () => void
  policyType: PolicyType | null
}

export function PolicyDialog({ open, onClose, policyType }: PolicyDialogProps) {
  const getPolicyContent = () => {
    switch (policyType) {
      case 'terms':
        return {
          title: 'Terms & Conditions',
          content: (
            <div className="space-y-4">
              <section>
                <h3 className="font-semibold text-lg mb-2">1. Order Acceptance</h3>
                <p className="text-sm text-muted-foreground">
                  By placing an order through Kingshill Mart's Click & Collect service, you agree to these terms and conditions. We reserve the right to refuse or cancel any order at our discretion.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">2. Collection Times</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Our collection service operates between 4:00 PM - 10:00 PM daily. You must collect your order during your selected time slot.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• <strong>1-hour grace period:</strong> If you don't arrive within your selected slot, we'll call you within the next hour.</li>
                  <li>• <strong>2+ hours late:</strong> A £1.00 storage fee will be applied to your order.</li>
                  <li>• <strong>Not collected by closing (10 PM):</strong> A £2.50 restocking fee will be charged and your order may be cancelled.</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">3. Age-Restricted Products</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Orders containing alcohol, cigarettes, vapes, or lottery products require valid photo ID at collection:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Accepted ID: UK/EU driving licence, passport, PASS card</li>
                  <li>• You must be 18 or over</li>
                  <li>• We reserve the right to refuse collection if adequate ID is not provided</li>
                  <li>• No refund will be issued if collection is refused due to insufficient ID</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">4. Payment</h3>
                <p className="text-sm text-muted-foreground">
                  Payment is processed securely at the time of order. We accept major credit/debit cards and Apple Pay. All prices include VAT where applicable.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">5. Product Availability</h3>
                <p className="text-sm text-muted-foreground">
                  While we strive to keep stock levels accurate, products may occasionally become unavailable. If an item is out of stock, we will contact you to arrange a substitute or refund.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">6. Customer Responsibility</h3>
                <p className="text-sm text-muted-foreground">
                  You are responsible for checking your order at the time of collection. Any discrepancies must be reported immediately to our staff.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">7. Contact Information</h3>
                <p className="text-sm text-muted-foreground">
                  For any questions or concerns, contact us at +44 1453 123 456 or hello@kingshillmart.co.uk
                </p>
              </section>
            </div>
          )
        }

      case 'privacy':
        return {
          title: 'Privacy Policy',
          content: (
            <div className="space-y-4">
              <section>
                <h3 className="font-semibold text-lg mb-2">1. Information We Collect</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  We collect information necessary to process your orders and provide our Click & Collect service:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Name and contact details (phone number, email address)</li>
                  <li>• Order history and preferences</li>
                  <li>• Payment information (processed securely through our payment provider)</li>
                  <li>• Collection time preferences</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">2. How We Use Your Information</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Your information is used to:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Process and fulfill your orders</li>
                  <li>• Send order confirmations and collection reminders via SMS</li>
                  <li>• Contact you if there are issues with your order</li>
                  <li>• Improve our service and product offerings</li>
                  <li>• Comply with legal obligations</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">3. Data Storage</h3>
                <p className="text-sm text-muted-foreground">
                  Your data is stored securely and retained only as long as necessary to fulfill our services and legal requirements. We use industry-standard security measures to protect your information.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">4. SMS Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  By providing your phone number, you consent to receive SMS notifications about your orders, including order confirmations, collection reminders, and important updates. You can opt out at any time through your account preferences.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">5. Third-Party Sharing</h3>
                <p className="text-sm text-muted-foreground">
                  We do not sell or share your personal information with third parties except as necessary to process payments and comply with legal requirements.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">6. Your Rights</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Under GDPR and UK data protection laws, you have the right to:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Access your personal data</li>
                  <li>• Request corrections to your data</li>
                  <li>• Request deletion of your data</li>
                  <li>• Object to data processing</li>
                  <li>• Withdraw consent at any time</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">7. Contact Us</h3>
                <p className="text-sm text-muted-foreground">
                  For privacy concerns or data requests, contact us at hello@kingshillmart.co.uk or call +44 1453 123 456.
                </p>
              </section>
            </div>
          )
        }

      case 'refund':
        return {
          title: 'Refund & Cancellation Policy',
          content: (
            <div className="space-y-4">
              <section>
                <h3 className="font-semibold text-lg mb-2">1. Order Cancellation</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  You may cancel your order before collection with the following conditions:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• <strong>Before preparation:</strong> Full refund within 24 hours</li>
                  <li>• <strong>After preparation:</strong> Refund minus a £2.50 restocking fee</li>
                  <li>• <strong>Same-day orders:</strong> Must cancel at least 2 hours before collection slot</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">2. How to Cancel</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  To cancel your order:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Call us on +44 1453 123 456 or +44 7700 900 123</li>
                  <li>• Email hello@kingshillmart.co.uk with your order number</li>
                  <li>• Visit the store in person</li>
                </ul>
                <p className="text-sm text-muted-foreground mt-2">
                  Provide your order number and contact details for verification.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">3. Refund Processing</h3>
                <p className="text-sm text-muted-foreground">
                  Refunds are processed to your original payment method within 3-5 business days after cancellation approval. You will receive a confirmation email once the refund has been issued.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">4. Late Collection Fees</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  If you don't collect your order on time:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• <strong>2+ hours late:</strong> £1.00 storage fee added</li>
                  <li>• <strong>Not collected by closing (10 PM):</strong> Order cancelled with £2.50 restocking fee</li>
                  <li>• Refund issued minus applicable fees</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">5. Product Issues</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  If you receive incorrect or damaged items:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Report immediately at collection or within 24 hours</li>
                  <li>• Contact us with photos of damaged items</li>
                  <li>• We will offer a replacement or full refund</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">6. Age-Restricted Items</h3>
                <p className="text-sm text-muted-foreground">
                  If you cannot provide valid ID for age-restricted items, collection will be refused and no refund will be issued. This is a legal requirement.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">7. Contact for Refunds</h3>
                <p className="text-sm text-muted-foreground">
                  For refund inquiries, call +44 1453 123 456 or email hello@kingshillmart.co.uk with your order number.
                </p>
              </section>
            </div>
          )
        }

      case 'allergy':
        return {
          title: 'Allergy Information',
          content: (
            <div className="space-y-4">
              <section>
                <h3 className="font-semibold text-lg mb-2">Important Notice</h3>
                <p className="text-sm text-muted-foreground">
                  At Kingshill Mart, we take food safety and allergen information seriously. This page provides guidance on allergens and how to access detailed product information.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">1. Common Allergens</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Our products may contain or come into contact with the following allergens:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Cereals containing gluten (wheat, rye, barley, oats)</li>
                  <li>• Crustaceans and molluscs</li>
                  <li>• Eggs</li>
                  <li>• Fish</li>
                  <li>• Peanuts</li>
                  <li>• Soybeans</li>
                  <li>• Milk and dairy products</li>
                  <li>• Tree nuts (almonds, hazelnuts, walnuts, etc.)</li>
                  <li>• Celery</li>
                  <li>• Mustard</li>
                  <li>• Sesame seeds</li>
                  <li>• Sulphur dioxide and sulphites</li>
                  <li>• Lupin</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">2. Product Information</h3>
                <p className="text-sm text-muted-foreground">
                  All packaged products sold in our store display full ingredient lists and allergen information on their packaging. Please read labels carefully before purchasing or consuming any product.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">3. Cross-Contamination</h3>
                <p className="text-sm text-muted-foreground">
                  While we handle products with care, we cannot guarantee that items are completely free from allergens due to the nature of our store environment. Cross-contamination may occur during storage, handling, or packaging.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">4. Fresh & Unpackaged Items</h3>
                <p className="text-sm text-muted-foreground">
                  For fresh bakery items, deli products, or unpackaged goods, please ask our staff for detailed allergen information. We maintain records of ingredients for all items prepared or sold loose.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">5. Special Dietary Requirements</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  If you have specific dietary requirements or severe allergies:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Call us before ordering on +44 1453 123 456</li>
                  <li>• Speak to our staff at collection for verification</li>
                  <li>• Request to see original product packaging</li>
                  <li>• Add notes to your order with specific allergen concerns</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">6. Manufacturer Information</h3>
                <p className="text-sm text-muted-foreground">
                  Product allergen information is provided by manufacturers and suppliers. While we ensure accuracy, formulations may change. Always check the product label for the most current information.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">7. Staff Training</h3>
                <p className="text-sm text-muted-foreground">
                  All Kingshill Mart staff are trained in food safety and allergen awareness. Our manager, Rajesh Patel, holds a Food Safety Level 5 certificate.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">8. Your Responsibility</h3>
                <p className="text-sm text-muted-foreground">
                  If you have a food allergy or intolerance, it is your responsibility to check product labels and ask questions about ingredients before consuming any item purchased from our store.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-lg mb-2">9. Contact for Allergen Queries</h3>
                <p className="text-sm text-muted-foreground">
                  For detailed allergen information or specific queries, contact us:
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  📞 Store: +44 1453 123 456<br />
                  📞 Manager: +44 7700 900 123<br />
                  ✉️ Email: hello@kingshillmart.co.uk
                </p>
              </section>
            </div>
          )
        }

      default:
        return { title: '', content: null }
    }
  }

  const { title, content } = getPolicyContent()

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">{title}</DialogTitle>
          <DialogDescription>
            Please read this information carefully
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <ScrollArea className="h-[calc(80vh-120px)] pr-4">
          {content}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
