import { Clock, XCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import PolicyLayout from '../components/PolicyLayout';

const HIGHLIGHTS = [
  { icon: Clock, title: '24-Hour Window', text: 'Cancel any order within 24 hours of placement for a full refund.' },
  { icon: XCircle, title: 'No Returns', text: 'All sales are final. We do not accept returns or exchanges post-delivery.' },
  { icon: RefreshCw, title: 'Full Refund', text: '100% refund credited back to your original payment method upon cancellation.' },
  { icon: ShieldCheck, title: 'Secure Processing', text: 'Refunds are processed securely via Razorpay within 5-7 business days.' },
];

const SECTIONS = [
  {
    id: 'cancellation-window',
    title: 'Cancellation Window',
    body: 'You may cancel your order within 24 hours of placing it. After this 24-hour window has passed, cancellations are no longer accepted. This policy applies to all orders regardless of their processing status. To cancel, log in to your account, navigate to Orders, and select "Cancel Order" on the eligible order.',
  },
  {
    id: 'no-return-policy',
    title: 'No Return & Exchange Policy',
    body: 'Twin A Apparels operates a strict no-return, no-exchange policy. All products are quality-checked before dispatch. Once an order has been delivered, we do not accept returns or exchanges under any circumstances. We encourage customers to carefully review product descriptions, size guides, and images before placing an order.',
  },
  {
    id: 'refund-process',
    title: 'Refund Process',
    body: 'Upon successful cancellation within the 24-hour window, a full 100% refund will be initiated to your original payment method. For Razorpay transactions, the refund is processed automatically and typically reflects in your account within 5-7 business days, depending on your bank or card issuer. You will receive an email confirmation once the refund has been initiated.',
  },
  {
    id: 'damaged-goods',
    title: 'Damaged or Defective Items',
    body: 'In the rare event that you receive a damaged or defective item, please contact us within 48 hours of delivery at support@twinapparels.com with photographs of the item. We will assess the issue and, at our discretion, offer a replacement or refund. This exception applies only to verifiably damaged goods and does not constitute a general return policy.',
  },
  {
    id: 'contact',
    title: 'Contact Us',
    body: 'For any cancellation-related queries, please reach out to our customer support team at support@twinapparels.com or through the Contact page. Our team is available Monday to Saturday, 10:00 AM to 6:00 PM IST.',
  },
];

const CancellationPage = () => (
  <PolicyLayout
    docTitle="Cancellation & Refund Policy — Twin A Apparels"
    path="/cancellation-policy"
    crumb="Cancellation & Refund Policy"
    title="Cancellation & Refund"
    subtitle="Our customer-first cancellation and refund terms."
    eyebrow="Policy"
    heading="Transparent Cancellation Terms"
    intro="We understand that plans can change. Our cancellation policy is designed to be fair and transparent, giving you the flexibility you need while ensuring the best service for all our customers."
    highlights={HIGHLIGHTS}
    sections={SECTIONS}
  />
);

export default CancellationPage;
