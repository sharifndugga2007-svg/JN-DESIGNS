import React, { useState, useRef, useEffect } from 'react';
import { Send, Leaf, ShoppingBag, MessageCircle, X, ChevronRight, Recycle, ChevronLeft, Share2, Plus, Minus, Download, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { jsPDF } from 'jspdf';
import { playPopSound, playTapSound } from './audio';

import duffelImg from './assets/images/patchwork_duffel_bag_1780047925734.png';
import backpackImg from './assets/images/striped_backpack_1780047942457.png';
import jacketImg from './assets/images/denim_bag_1780047963234.png';

import kitengeImg from './assets/images/kitenge_pattern_1780049154089.png';
import ankaraImg from './assets/images/ankara_pattern_1780049173480.png';
import denimImg from './assets/images/denim_patchwork_1780049191666.png';

import studioSortingImg from './assets/images/sorting_fabrics_1780050705065.png';
import studioSewingImg from './assets/images/sewing_process_1780050721878.png';
import studioFinishingImg from './assets/images/finishing_touches_1780050738447.png';

type Role = 'user' | 'model';
interface Message {
  role: Role;
  text: string;
}

const PRODUCTS = [
  {
    id: 1,
    name: "Upcycled Patchwork Duffel Bags",
    description: "Made from recycled Kampala denim and vibrant Kitenge/Ankara fabrics. Best for travel and weekends. Reduces landfill waste.",
    price: "60,000 - 80,000 UGX",
    image: duffelImg
  },
  {
    id:  2,
    name: "Eco-Backpacks",
    description: "Minimalist, durable, striped canvas and denim. Perfect for daily use or students, embracing sustainable design.",
    price: "Prices vary",
    image: backpackImg
  },
  {
    id: 3,
    name: "Climate Action Denim Jackets",
    description: "Hand-painted, statement wearable art pieces celebrating sustainability and eco-conscious fashion.",
    price: "Made to order",
    image: jacketImg
  }
];

const TESTIMONIALS = [
  {
    id: 1,
    text: "The patchwork duffel I bought is absolutely stunning. I get compliments every time I travel, and knowing it's upcycled makes it even more special.",
    author: "Sarah K.",
    role: "Freelance Photographer"
  },
  {
    id: 2,
    text: "Josephine's craftsmanship is unmatched. My eco-backpack has survived daily commutes and heavy textbooks while looking incredibly chic.",
    author: "David M.",
    role: "University Student"
  },
  {
    id: 3,
    text: "I wore the Climate Action Jacket to a sustainability conference, and it sparked so many amazing conversations. It's truly wearable art.",
    author: "Elena R.",
    role: "Environmental Consultant"
  }
];

const PATTERNS = [
  { id: 1, name: 'Vibrant Kitenge', image: kitengeImg },
  { id: 2, name: 'Traditional Ankara', image: ankaraImg },
  { id: 3, name: 'Upcycled Denim Patchwork', image: denimImg }
];

const STUDIO_TOUR = [
  { id: 1, title: 'Material Sourcing & Recovery', description: 'Every piece begins in the markets of Kampala where we rescue second-hand denim and offcut Kitenge fabrics from entering landfills.', image: studioSortingImg },
  { id: 2, title: 'Handcrafted Assembly', description: 'Our local artisans meticulously measure, cut, and stitch the recovered materials on vintage machines, bringing the patchworks to life.', image: studioSewingImg },
  { id: 3, title: 'Artisan Finishing', description: 'Jackets and bags are hand-painted with traditional African motifs, guaranteeing that no two creations are ever exactly the same.', image: studioFinishingImg }
];

const FAQS = [
  {
    id: 1,
    question: "What are your shipping options within Uganda?",
    answer: "We offer Nationwide delivery across Uganda! Standard reliable delivery within Kampala takes 1-2 business days. For upcountry deliveries (like Gulu, Jinja, or Mbarara), expect your upcycled pieces within 3-5 business days via trusted courier services."
  },
  {
    id: 2,
    question: "Do you offer discounts for bulk orders?",
    answer: "Yes, we do! We provide generous discounts for bulk purchases, which are perfect for corporate retreats, eco-conscious events, or school groups. Please reach out via WhatsApp with your required quantities, and we'll create a customized quote for you."
  },
  {
    id: 3,
    question: "How should I care for my hand-painted Climate Action Jacket?",
    answer: "To preserve the vibrancy of the hand-painted art, we recommend gentle hand-washing in cold water or spot-cleaning. Avoid harsh detergents and do not iron directly over the painted areas. If machine washing is necessary, turn the jacket inside out and use a delicate cycle."
  }
];

export default function App() {
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [currentTourStep, setCurrentTourStep] = useState(0);
  const [isProductsLoaded, setIsProductsLoaded] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm Josephine's automatic AI digital assistant. Welcome to JN Designs. How can I help you discover our upcycled, eco-friendly fashion today? You can ask me to see our current patterns or ask about any of our eco-products!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isChatOpen) {
      scrollToBottom();
    }
  }, [messages, isChatOpen]);

  useEffect(() => {
    if (!hasAutoOpened) {
      const timer = setTimeout(() => {
        setIsChatOpen(true);
        setHasAutoOpened(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [hasAutoOpened]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsProductsLoaded(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleShare = async (product: typeof PRODUCTS[0]) => {
    const shareData = {
      title: `${product.name} - JN Designs`,
      text: `Check out ${product.name} from JN Designs' eco-friendly collection!`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        alert('Link copied to clipboard! Share it with your friends.');
      }
    } catch (error) {
      console.log('Share canceled or failed', error);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    let y = 20;
    
    doc.setFontSize(22);
    doc.setTextColor(34, 45, 34);
    doc.text("JN Designs - Order Summary", 20, y);
    y += 12;
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 20, y);
    y += 15;

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);

    messages.forEach(msg => {
      const isUser = msg.role === 'user';
      
      doc.setFont("helvetica", "bold");
      doc.text(isUser ? "You:" : "JN Designs:", 20, y);
      doc.setFont("helvetica", "normal");
      
      const cleanText = msg.text.replace(/\*\*/g, '').replace('[SHOW_GALLERY]', '');
      const textLines = doc.splitTextToSize(cleanText, 170);
      
      if (y + (textLines.length * 6) + 10 > 280) {
        doc.addPage();
        y = 20;
      }
      
      doc.text(textLines, 20, y + 6);
      y += (textLines.length * 6) + 12;
    });

    doc.save("JN_Designs_Order_Summary.pdf");
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    if (isSoundEnabled) playPopSound();

    const userMsg = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user', text: userMsg } as Message];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === "API_KEY_MISSING") {
          setMessages((prev) => [...prev, { role: 'model', text: data.message }]);
          return;
        }
        throw new Error('Failed to fetch response');
      }

      setMessages((prev) => [...prev, { role: 'model', text: data.text }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { role: 'model', text: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const nextTourStep = () => {
    if (isSoundEnabled) playTapSound();
    setCurrentTourStep((prev) => (prev + 1) % STUDIO_TOUR.length);
  };

  const prevTourStep = () => {
    if (isSoundEnabled) playTapSound();
    setCurrentTourStep((prev) => (prev - 1 + STUDIO_TOUR.length) % STUDIO_TOUR.length);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setIsSubscribed(true);
      setEmail('');
      setTimeout(() => setIsSubscribed(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream font-sans text-brand-ink">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-serif italic text-brand-ink font-semibold">JN Designs</h1>
          </div>
          <button 
            onClick={() => setIsChatOpen(true)}
            className="flex items-center gap-2 text-sm font-medium text-brand-olive hover:text-brand-ink transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="hidden sm:inline">Ask Assistant</span>
          </button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative px-6 py-24 sm:py-32 overflow-hidden flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center gap-2 text-brand-clay text-[11px] uppercase tracking-widest font-semibold mb-4">
              <span>Kampala • Uganda</span>
            </div>
            <h2 className="text-5xl sm:text-7xl font-serif font-light tracking-tight text-brand-ink leading-[1.1]">
              Upcycled.<br/>Eco-friendly.<br/>Uniquely yours.
            </h2>
            <p className="text-lg sm:text-xl text-brand-ink/70 max-w-2xl mx-auto leading-relaxed">
              Discover handcrafted statement pieces by Josephine Nakiyimba. We transform recycled Kampala denim and vibrant Ankara fabrics into purposeful fashion, reducing landfill waste one bag at a time.
            </p>
            <div className="pt-8">
               <button 
                onClick={() => setIsChatOpen(true)}
                className="bg-brand-olive hover:bg-brand-ink text-white px-8 py-4 rounded-full font-medium inline-flex items-center gap-2 transition-all hover:scale-105"
              >
                 Speak with our Brand Assistant
                 <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </section>

        {/* Products Collection */}
        <section className="py-24 px-6 max-w-6xl mx-auto">
          <div className="mb-16 text-center">
            <h3 className="text-4xl font-serif font-light text-brand-ink">The Collection</h3>
            <p className="text-brand-ink/70 mt-2 font-medium">Every piece tells a story of renewal.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {!isProductsLoaded ? (
              // Skeletons
              Array.from({ length: 3 }).map((_, i) => (
                <div 
                  key={`skeleton-${i}`}
                  className="flex flex-col bg-white rounded-xl border border-brand-border h-[420px]"
                >
                  <div className="aspect-square bg-brand-cream/50 animate-pulse rounded-t-xl" />
                  <div className="p-6 flex-1 flex flex-col gap-4">
                    <div className="h-6 bg-brand-cream animate-pulse rounded w-3/4" />
                    <div className="space-y-2 mb-6">
                      <div className="h-4 bg-brand-cream animate-pulse rounded w-full" />
                      <div className="h-4 bg-brand-cream animate-pulse rounded w-5/6" />
                      <div className="h-4 bg-brand-cream animate-pulse rounded w-4/6" />
                    </div>
                    <div className="flex items-center justify-between mt-auto">
                      <div className="h-5 bg-brand-cream animate-pulse rounded w-1/3" />
                      <div className="flex gap-2">
                        <div className="w-10 h-10 rounded-full bg-brand-cream animate-pulse" />
                        <div className="w-10 h-10 rounded-full bg-brand-cream animate-pulse" />
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // Actual Products
              PRODUCTS.map((product, i) => (
                <motion.div 
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                  className="group relative flex flex-col bg-white rounded-xl bg-clip-border border border-brand-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="aspect-square overflow-hidden bg-white p-4 relative rounded-t-xl">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700 rounded-lg"
                    />
                    {i === 0 && <span className="absolute top-6 left-6 bg-brand-olive text-white text-[10px] px-2 py-1 rounded uppercase tracking-wider">Bestseller</span>}
                    {i === 1 && <span className="absolute top-6 left-6 bg-brand-olive text-white text-[10px] px-2 py-1 rounded uppercase tracking-wider">Eco</span>}
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <h4 className="text-base font-semibold text-brand-ink leading-tight">{product.name}</h4>
                    </div>
                    <p className="text-brand-ink/70 text-[13px] leading-relaxed mb-6 flex-1">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="font-semibold text-brand-clay text-[14px]">{product.price}</span>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleShare(product)}
                          className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-brand-ink/50 hover:bg-brand-cream hover:text-brand-ink transition-colors border border-brand-border"
                          aria-label="Share this product"
                        >
                          <Share2 className="w-[18px] h-[18px]" />
                        </button>
                        <button 
                          onClick={() => setIsChatOpen(true)}
                          className="w-10 h-10 rounded-full bg-brand-cream flex items-center justify-center text-brand-ink/70 hover:bg-brand-olive hover:text-white transition-colors border border-brand-border"
                          aria-label="Inquire about this product"
                        >
                          <ShoppingBag className="w-[18px] h-[18px]" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-24 px-6 bg-white border-t border-brand-border">
          <div className="max-w-4xl mx-auto text-center">
            <div className="text-brand-clay text-[11px] uppercase tracking-widest font-semibold mb-4">
              Community Voices
            </div>
            <h3 className="text-4xl font-serif font-light text-brand-ink mb-12">What Our Clients Say</h3>
            
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                   key={currentTestimonial}
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   transition={{ duration: 0.3 }}
                   className="px-8 sm:px-16"
                >
                  <p className="text-2xl sm:text-3xl font-serif italic text-brand-ink/80 leading-relaxed mb-8">
                    "{TESTIMONIALS[currentTestimonial].text}"
                  </p>
                  <div className="flex flex-col items-center">
                    <span className="font-semibold text-brand-ink text-sm">{TESTIMONIALS[currentTestimonial].author}</span>
                    <span className="text-brand-ink/50 text-xs mt-1 uppercase tracking-wider">{TESTIMONIALS[currentTestimonial].role}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
              
              <button 
                onClick={prevTestimonial}
                className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-brand-cream text-brand-ink/50 hover:bg-brand-olive hover:text-white transition-colors border border-brand-border sm:-ml-4"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={nextTestimonial}
                className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-brand-cream text-brand-ink/50 hover:bg-brand-olive hover:text-white transition-colors border border-brand-border sm:-mr-4"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="flex justify-center gap-2 mt-12">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentTestimonial(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === currentTestimonial ? 'bg-brand-olive' : 'bg-brand-border hover:bg-brand-olive/50'}`}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Virtual Tour Section */}
        <section className="py-24 px-6 bg-white border-t border-brand-border">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <div className="text-brand-clay text-[11px] uppercase tracking-widest font-semibold mb-4">
                Behind The Scenes
              </div>
              <h3 className="text-4xl font-serif font-light text-brand-ink mb-6">Virtual Studio Tour</h3>
              <p className="max-w-2xl mx-auto text-brand-ink/70 leading-relaxed text-[15px]">
                Take a glimpse into our Kampala studio and see how discarded materials are lovingly transformed into unique wearable art.
              </p>
            </div>
            
            <div className="relative rounded-2xl overflow-hidden bg-brand-cream border border-brand-border shadow-sm group">
              <div className="flex flex-col md:flex-row h-full md:h-[500px]">
                {/* Image Side */}
                <div className="w-full md:w-3/5 h-64 md:h-full relative overflow-hidden bg-brand-olive/5">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentTourStep}
                      src={STUDIO_TOUR[currentTourStep].image}
                      alt={STUDIO_TOUR[currentTourStep].title}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="lazy"
                    />
                  </AnimatePresence>
                </div>
                
                {/* Content Side */}
                <div className="w-full md:w-2/5 p-8 md:p-12 flex flex-col justify-center relative">
                  <div className="absolute top-8 right-8 text-brand-olive/20 font-serif text-6xl font-light">
                    0{currentTourStep + 1}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentTourStep}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="relative z-10"
                    >
                      <h4 className="text-2xl font-serif text-brand-ink mb-4">{STUDIO_TOUR[currentTourStep].title}</h4>
                      <p className="text-brand-ink/70 leading-relaxed">
                        {STUDIO_TOUR[currentTourStep].description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                  
                  <div className="flex items-center gap-4 mt-12 z-10">
                    <button 
                      onClick={prevTourStep}
                      className="w-10 h-10 flex items-center justify-center rounded-full border border-brand-border text-brand-ink hover:bg-brand-olive hover:text-white transition-colors"
                      aria-label="Previous tour step"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex gap-2">
                      {STUDIO_TOUR.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            if (isSoundEnabled) playTapSound();
                            setCurrentTourStep(i);
                          }}
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentTourStep ? 'bg-brand-olive w-6' : 'bg-brand-border hover:bg-brand-olive/50'}`}
                          aria-label={`Go to step ${i + 1}`}
                        />
                      ))}
                    </div>
                    <button 
                      onClick={nextTourStep}
                      className="w-10 h-10 flex items-center justify-center rounded-full border border-brand-border text-brand-ink hover:bg-brand-olive hover:text-white transition-colors"
                      aria-label="Next tour step"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 px-6 bg-brand-cream border-t border-brand-border">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-16">
              <div className="text-brand-clay text-[11px] uppercase tracking-widest font-semibold mb-4">
                Support & Details
              </div>
              <h3 className="text-4xl font-serif font-light text-brand-ink">Frequently Asked Questions</h3>
            </div>
            <div className="space-y-4">
              {FAQS.map((faq) => (
                <div 
                  key={faq.id} 
                  className="bg-white rounded-xl border border-brand-border overflow-hidden transition-all duration-300 shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaqId(openFaqId === faq.id ? null : faq.id)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                    aria-expanded={openFaqId === faq.id}
                  >
                    <span className="font-semibold text-brand-ink pr-4">{faq.question}</span>
                    <span className="shrink-0 text-brand-olive flex items-center justify-center w-8 h-8 rounded-full bg-brand-olive/10">
                      {openFaqId === faq.id ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  <AnimatePresence>
                    {openFaqId === faq.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                      >
                        <div className="px-6 pb-6 text-brand-ink/70 leading-relaxed text-[15px]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Global Impact Section */}
        <section className="py-20 px-6 bg-brand-olive text-white">
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
            <Leaf className="w-10 h-10 mb-6 opacity-80" />
            <h3 className="text-3xl sm:text-4xl font-serif font-light mb-4 text-brand-cream">Our Global Impact</h3>
            <p className="text-white/80 font-medium mb-12 max-w-xl text-[15px] leading-relaxed">
              Every handcrafted piece represents a step toward a sustainable future. Based on our current collection, here is an estimate of the textile waste we are diverting from local landfills.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full max-w-2xl">
              <div className="flex-1 flex flex-col items-center p-8 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm w-full">
                <span className="text-5xl font-serif font-semibold text-brand-cream mb-2">{PRODUCTS.length}</span>
                <span className="text-[11px] uppercase tracking-[2px] text-white/60 font-semibold">Active Designs</span>
              </div>
              <div className="flex-1 flex flex-col items-center p-8 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm w-full">
                <span className="text-5xl font-serif font-semibold text-brand-cream mb-2">{(PRODUCTS.length * 2.5).toFixed(1)}</span>
                <span className="text-[11px] uppercase tracking-[2px] text-white/60 font-semibold">KG Waste Diverted</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer-meta border-t border-brand-border bg-brand-cream">
        <div className="py-16 border-b border-brand-border">
          <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="max-w-md">
              <h4 className="text-2xl font-serif font-semibold text-brand-ink mb-2">Join the Movement</h4>
              <p className="text-brand-ink/70 text-sm mb-6 md:mb-0 leading-relaxed">Subscribe to receive updates on new sustainable collections, exclusive offers, and stories from our workshop.</p>
            </div>
            
            <form onSubmit={handleSubscribe} className="w-full md:w-auto flex-1 max-w-md relative">
              {isSubscribed ? (
                <div className="bg-brand-olive/5 border border-brand-olive/20 text-brand-olive px-6 py-4 rounded-full text-sm font-medium flex items-center justify-center text-center animate-in fade-in slide-in-from-bottom-2">
                  Thank you! We've added you to our community.
                </div>
              ) : (
                <div className="flex items-center bg-white border border-brand-border rounded-full p-1 focus-within:border-brand-olive focus-within:ring-1 focus-within:ring-brand-olive transition-all shadow-sm">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-transparent border-none outline-none text-sm text-brand-ink px-5 py-2.5 placeholder:text-brand-ink/40"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-brand-ink text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-brand-olive transition-colors shrink-0"
                  >
                    Subscribe
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
        <div className="py-8 text-center bg-brand-cream">
          <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-[10px] font-semibold text-brand-ink/50 uppercase tracking-[1px]">Member of SINA Network</div>
            <div className="text-[12px] font-semibold text-brand-ink/70">
              Orders & Inquiries: <a href="https://wa.me/256703207684" className="hover:text-brand-olive transition-colors text-brand-olive" target="_blank" rel="noopener noreferrer">WhatsApp +256 703 207684</a>
            </div>
            <div className="text-[11px] text-brand-ink/50">&copy; {new Date().getFullYear()} JN Designs</div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <motion.a
        href="https://wa.me/256703207684"
        target="_blank"
        rel="noopener noreferrer"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="fixed bottom-6 left-6 w-16 h-16 bg-[#25D366] text-white rounded-full shadow-lg flex items-center justify-center hover:bg-[#1ebe57] transition-all hover:-translate-y-1 z-40"
        aria-label="Chat on WhatsApp"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
        </svg>
      </motion.a>

      {/* Floating Chat Widget */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-6 right-6 w-16 h-16 bg-brand-olive text-white rounded-full shadow-lg flex items-center justify-center hover:bg-brand-ink transition-colors z-40"
            aria-label="Open Chat"
          >
            <MessageCircle className="w-8 h-8" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed sm:bottom-6 sm:right-6 sm:w-[400px] w-full h-[100dvh] sm:h-[600px] bg-white sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 border border-brand-border"
          >
            {/* Chat Header */}
            <div className="bg-white border-b border-brand-border text-brand-ink p-6 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-brand-cream border border-brand-border rounded-full flex items-center justify-center font-serif italic text-xl font-semibold text-brand-olive">
                  JN
                </div>
                <div>
                  <h3 className="font-semibold text-base text-brand-ink">Automatic AI Assistant</h3>
                  <p className="text-xs text-brand-ink/60 flex items-center">
                    <span className="w-2 h-2 bg-[#4caf50] rounded-full inline-block mr-1.5 animate-pulse"></span>
                    Powered by AI • Always Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                  className="p-2 text-brand-ink/50 hover:text-brand-ink hover:bg-brand-cream rounded-full transition-colors"
                  aria-label="Toggle Sound"
                  title="Toggle Sound"
                >
                  {isSoundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </button>
                <button 
                  onClick={generatePDF}
                  className="p-2 text-brand-ink/50 hover:text-brand-ink hover:bg-brand-cream rounded-full transition-colors"
                  aria-label="Download Order Summary"
                  title="Download Chat Summary as PDF"
                >
                  <Download className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setIsChatOpen(false)}
                  className="p-2 text-brand-ink/50 hover:text-brand-ink hover:bg-brand-cream rounded-full transition-colors"
                  aria-label="Close Chat"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gradient-to-b from-white to-brand-cream">
              {messages.map((msg, index) => {
                const hasGallery = msg.role === 'model' && msg.text.includes('[SHOW_GALLERY]');
                const displayText = msg.text.replace('[SHOW_GALLERY]', '').trim();

                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={index} 
                    className={`flex flex-col gap-3 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-[20px] p-4 text-[14px] leading-[1.5] ${
                        msg.role === 'user' 
                          ? 'bg-brand-olive text-white rounded-br-sm' 
                          : 'bg-brand-cream border border-brand-border text-brand-ink rounded-bl-sm'
                      }`}
                    >
                      {msg.role === 'model' ? (
                        <div className="prose prose-sm font-sans text-brand-ink opacity-90 max-w-none">
                          <Markdown>{displayText}</Markdown>
                        </div>
                      ) : (
                        <p className="text-[14px]">{displayText}</p>
                      )}
                    </div>
                    
                    {hasGallery && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="w-full max-w-[90%] overflow-x-auto pb-4 pt-2 hide-scrollbar flex gap-3"
                      >
                        {PATTERNS.map((pattern) => (
                          <div 
                            key={pattern.id} 
                            className="shrink-0 w-32 flex flex-col gap-2 cursor-pointer"
                            onClick={() => { if (isSoundEnabled) playTapSound(); }}
                          >
                            <div className="w-full h-32 rounded-xl overflow-hidden shadow-sm border border-brand-border">
                              <img src={pattern.image} alt={pattern.name} loading="lazy" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                            </div>
                            <span className="text-[11px] font-medium text-brand-ink/70 text-center">{pattern.name}</span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-brand-cream border border-brand-border rounded-[20px] rounded-bl-sm p-4 flex items-center gap-2 text-brand-ink/50">
                    <div className="w-1.5 h-1.5 bg-brand-olive/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-brand-olive/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-brand-olive/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-6 bg-white border-t border-brand-border shrink-0">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex items-center justify-between bg-brand-cream border border-brand-border rounded-full p-2 pr-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-transparent border-none outline-none text-[14px] text-brand-ink placeholder:text-brand-ink/40 px-4"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="w-8 h-8 shrink-0 flex items-center justify-center bg-brand-olive text-white rounded-full hover:bg-brand-ink disabled:opacity-50 disabled:hover:bg-brand-olive transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
              <p className="text-[10px] text-center text-brand-ink/40 mt-3 font-semibold uppercase tracking-wider">
                AI POWERED • JN DESIGNS OFFICIAL
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

