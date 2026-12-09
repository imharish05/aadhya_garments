import { Truck, MapPin, Package, Clock } from 'lucide-react';
import PolicyLayout from '../components/PolicyLayout';

const HIGHLIGHTS = [
  { icon: Truck, title: 'Shiprocket Partnered', text: 'Pan-India delivery powered by Shiprocket & top courier partners.' },
  { icon: Package, title: 'Atelier Packaged', text: 'Boxes double-wrapped and padded for extra security.' },
  { icon: MapPin, title: 'Live Shiprocket Tracking', text: 'Real-time AWB tracking link sent via SMS & email upon dispatch.' },
  { icon: Clock, title: 'Delivery Speed', text: 'Metros: 2-4 business days. Rest of India: 4-7 business days.' },
];

const SECTIONS = [
  {
    id: 'processing',
    title: 'Processing & Shiprocket Dispatch',
    body: 'Standard catalog products are packed and handed over to our Shiprocket courier partners within 24 to 48 hours of payment confirmation. Once picked up, an automated Shiprocket tracking link with your AWB number is shared so you can monitor your shipment in real time.',
  },
  {
    id: 'charges',
    title: 'Shipping Charges',
    body: 'Orders exceeding ₹1,499 qualify for free domestic shipping. For domestic orders within India below ₹1,499, a flat shipping fee of ₹99 is added at checkout. International shipping charges are calculated dynamically based on package weight and destination country.',
  },
  {
    id: 'transit',
    title: 'Transit Care & Delivery',
    body: 'All shipments are handled through Shiprocket’s verified courier network (such as Delhivery, Blue Dart, Xpressbees, and DTDC) with transit protection. Please ensure someone is available at the delivery address to receive the package, and contact us immediately if the outer seal appears tampered with.',
  },
];

const ShippingPage = () => (
  <PolicyLayout
    docTitle="Shipping Policy — Twin A Apparels"
    path="/shipping"
    crumb="Shipping Policy"
    title="Shipping & Delivery"
    subtitle="Our premium packaging standards and courier timelines."
    eyebrow="Global Logistics"
    heading="Delivering Elegance Safely"
    intro="We understand that the anticipation of receiving your luxury items is part of the experience. Whether you ordered the latest smart home devices, premium designer outerwear, or organic beauty essentials, every item is wrapped in custom eco-friendly packaging and dispatched via premium courier networks."
    highlights={HIGHLIGHTS}
    sections={SECTIONS}
  />
);

export default ShippingPage;