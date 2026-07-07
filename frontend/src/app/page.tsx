'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Check, Users, Zap, BrainCircuit, ArrowRight, Star, Shield, Rocket, Globe, Code, Layers, Layout, ChevronRight } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useRef } from 'react';

const avatar1 = PlaceHolderImages.find((img) => img.id === 'avatar1')?.imageUrl || '';
const avatar2 = PlaceHolderImages.find((img) => img.id === 'avatar2')?.imageUrl || '';
const avatar3 = PlaceHolderImages.find((img) => img.id === 'avatar3')?.imageUrl || '';

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const features = [
    {
      title: 'AI-Powered Matching',
      description: 'Our smart algorithm connects you with the right projects and people based on your skills, interests, and learning goals. Stop guessing and start building.',
      icon: <BrainCircuit className="h-8 w-8 text-primary" />,
      colSpan: 'md:col-span-2',
      image: <div className="absolute right-0 bottom-0 opacity-20 pointer-events-none"><BrainCircuit className="w-64 h-64 -mb-16 -mr-16" /></div>
    },
    {
      title: 'Collaborative Workspaces',
      description: 'Each project gets a dedicated space with real-time chat, tasks, and file sharing to keep your team synced.',
      icon: <Users className="h-8 w-8 text-primary" />,
      colSpan: 'md:col-span-1',
    },
    {
      title: 'Skill Verification',
      description: 'Validate your expertise through peer reviews and project completions. Build a portfolio that stands out.',
      icon: <Shield className="h-8 w-8 text-primary" />,
      colSpan: 'md:col-span-1',
    },
    {
      title: 'Lightning Fast Workflows',
      description: 'From idea to execution in minutes. SynergyHub removes the friction of team building so you can focus on code.',
      icon: <Zap className="h-8 w-8 text-primary" />,
      colSpan: 'md:col-span-2',
    }
  ];

  const testimonials = [
    {
      name: 'Alex Doe',
      role: 'Full Stack Developer',
      quote: 'SynergyHub helped me find a team for a weekend hackathon in just a few hours. The AI matching was spot on!',
      avatar: avatar1,
    },
    {
      name: 'Sarah Chen',
      role: 'Product Designer',
      quote: "I was looking to get into a social impact project, and I found the perfect one here. It's been an amazing experience.",
      avatar: avatar2,
    },
    {
      name: 'Marcus Johnson',
      role: 'CS Student',
      quote: "As a student, getting real-world experience is tough. SynergyHub made it possible for me to contribute to a startup's MVP.",
      avatar: avatar3,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary/20" ref={containerRef}>
      <SiteHeader />
      <main className="flex-1 overflow-hidden">

        {/* HERO SECTION */}
        <section className="relative w-full min-h-[90vh] flex items-center pt-20 pb-32 overflow-hidden border-b border-border">
          {/* Animated Background Gradients */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] rounded-full pointer-events-none opacity-50" />
          <div className="absolute inset-0 opacity-20 pointer-events-none"></div>
          
          <div className="container relative mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center px-4 md:px-8 z-10">
            {/* Left Content */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-10 text-center lg:text-left"
            >
              
              <h1 className="font-headline text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-8xl leading-[1.05]">
                Build Faster with the <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">Perfect Team.</span>
              </h1>
              
              <p className="max-w-xl mx-auto lg:mx-0 text-muted-foreground text-lg md:text-2xl leading-relaxed font-light">
                SynergyHub connects skilled developers with innovative projects. Stop searching and start building the future together.
              </p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start"
              >
                <Button asChild size="lg" className="h-14 px-8 text-lg rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xl shadow-primary/40 transition-all hover:scale-105 border border-primary-foreground/10">
                  <Link href="/signup">Get Started Free <ArrowRight className="ml-2 h-5 w-5" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-14 px-8 text-lg rounded-xl border-border bg-background/50 backdrop-blur-md hover:bg-accent transition-all hover:scale-105 text-foreground shadow-sm">
                  <Link href="#features">Explore Platform</Link>
                </Button>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="flex items-center justify-center lg:justify-start gap-4 text-sm text-muted-foreground pt-4"
              >
                <div className="flex -space-x-3">
                  {[avatar1, avatar2, avatar3].map((src, i) => (
                    <Avatar key={i} className="border-2 border-background w-10 h-10 shadow-lg"><AvatarImage src={src} /><AvatarFallback>U</AvatarFallback></Avatar>
                  ))}
                </div>
                <div className="flex flex-col items-start">
                  <div className="flex gap-1 text-yellow-500">
                    {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 fill-current" />)}
                  </div>
                  <p className="font-medium text-foreground">Loved by 10,000+ creators</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Interactive Mockup */}
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
              className="relative hidden lg:flex justify-end items-center h-[600px] perspective-1000"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-purple-600/20 blur-3xl rounded-full" />
              
              {/* Floating UI Elements */}
              <motion.div 
                animate={{ y: [-10, 10, -10], rotateY: [-5, 5, -5] }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                className="relative w-[500px] h-[400px] bg-background/80 dark:bg-card/40 backdrop-blur-2xl border border-black/10 dark:border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-4 transform rotate-y-[-10deg] rotate-x-[5deg]"
              >
                {/* Header Mock */}
                <div className="flex justify-between items-center pb-4 border-b border-black/5 dark:border-white/5">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  </div>
                  <Badge variant="outline" className="border-primary/50 text-primary bg-primary/10">98% Match</Badge>
                </div>
                {/* Content Mock */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-purple-600 p-0.5"><div className="w-full h-full bg-background rounded-full flex items-center justify-center"><Users className="w-5 h-5 text-primary" /></div></div>
                    <div>
                      <div className="w-32 h-4 rounded bg-black/10 dark:bg-white/10 mb-2"></div>
                      <div className="w-24 h-3 rounded bg-black/5 dark:bg-white/5"></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="h-24 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex flex-col justify-center items-center">
                      <Code className="w-6 h-6 text-muted-foreground mb-2" />
                      <div className="w-16 h-2 rounded bg-black/10 dark:bg-white/10"></div>
                    </div>
                    <div className="h-24 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex flex-col justify-center items-center">
                      <Layout className="w-6 h-6 text-muted-foreground mb-2" />
                      <div className="w-16 h-2 rounded bg-black/10 dark:bg-white/10"></div>
                    </div>
                  </div>
                  <div className="h-16 rounded-xl bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 mt-4 flex items-center px-4">
                     <span className="text-primary text-sm font-semibold flex items-center gap-2"><Check className="w-4 h-4"/> Connect with Alice</span>
                  </div>
                </div>
              </motion.div>
              
              <motion.div 
                animate={{ y: [10, -10, 10] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-10 -left-10 w-64 h-32 bg-background/90 dark:bg-card/60 backdrop-blur-xl border border-black/10 dark:border-white/10 rounded-xl shadow-2xl p-4 flex items-center gap-4"
              >
                 <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center"><Zap className="w-6 h-6 text-green-500" /></div>
                 <div>
                    <p className="font-bold text-sm text-foreground">Project Launched!</p>
                    <p className="text-xs text-muted-foreground">Team formation complete in 2 hours</p>
                 </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* BENTO GRID FEATURES SECTION */}
        <section id="features" className="w-full py-32 relative bg-secondary/30">
          <div className="container mx-auto px-4 md:px-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="text-center space-y-4 mb-20"
            >
              <h2 className="font-headline text-4xl font-bold tracking-tight sm:text-5xl">
                A Workflow that <span className="text-primary italic">Actually Works.</span>
              </h2>
              <p className="max-w-2xl mx-auto text-muted-foreground text-xl">
                We replaced outdated networking with intelligent tools built for modern teams.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(250px,auto)]">
              {features.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.1 }}
                  className={`group relative overflow-hidden rounded-3xl border border-black/5 dark:border-white/10 bg-background/50 dark:bg-white/5 backdrop-blur-md shadow-sm dark:shadow-none hover:bg-background/80 dark:hover:bg-white/10 transition-colors duration-500 p-8 flex flex-col justify-between ${feature.colSpan}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  {feature.image}
                  
                  <div className="relative z-10 space-y-6">
                    <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/10 flex items-center justify-center border border-black/5 dark:border-white/5 shadow-inner">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-headline text-2xl font-bold mb-3">{feature.title}</h3>
                      <p className="text-muted-foreground text-lg leading-relaxed max-w-md">{feature.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS: VERTICAL TIMELINE */}
        <section className="w-full py-32 bg-secondary/50 dark:bg-black/40 border-y border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 blur-[150px] rounded-full pointer-events-none" />
          
          <div className="container mx-auto px-4 md:px-8 max-w-5xl">
            <div className="mb-20">
              <Badge variant="outline" className="mb-4 text-primary border-primary/30">Process</Badge>
              <h2 className="font-headline text-4xl font-bold tracking-tight sm:text-5xl">
                From Idea to MVP in 3 Steps
              </h2>
            </div>

            <div className="space-y-12 relative">
              {/* Connecting Line */}
              <div className="absolute left-[27px] top-[40px] bottom-[40px] w-0.5 bg-gradient-to-b from-primary via-purple-500 to-transparent opacity-30 hidden md:block" />

              {[
                { step: '01', title: 'Create Your Profile', desc: 'Connect your GitHub, list your tech stack, and let us know what kind of projects excite you.' },
                { step: '02', title: 'Get Matched instantly', desc: 'Our AI analyzes your skills and pairs you with high-potential projects and complementary teammates.' },
                { step: '03', title: 'Launch & Collaborate', desc: 'Enter your dedicated workspace, integrate your tools, and start shipping code.' }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: i * 0.2 }}
                  className="relative md:pl-20"
                >
                  <div className="hidden md:flex absolute left-0 top-1.5 w-14 h-14 rounded-full bg-background border-2 border-primary shadow-[0_0_15px_rgba(124,92,247,0.3)] items-center justify-center z-10">
                    <span className="font-bold text-lg text-primary">{item.step}</span>
                  </div>
                  <div className="bg-background/80 dark:bg-white/5 border border-border dark:border-white/10 rounded-2xl p-8 hover:bg-background dark:hover:bg-white/10 transition-colors shadow-sm dark:shadow-none">
                    <h3 className="font-headline text-2xl font-bold mb-2"><span className="text-primary md:hidden mr-2">{item.step}.</span>{item.title}</h3>
                    <p className="text-muted-foreground text-lg">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS MASONRY */}
        <section className="w-full py-32 relative bg-background">
          <div className="container mx-auto px-4 md:px-8">
            <div className="text-center mb-20">
               <h2 className="font-headline text-4xl font-bold tracking-tight sm:text-5xl mb-4">
                Community Stories
              </h2>
              <p className="text-muted-foreground text-xl">Don't just take our word for it.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
              {testimonials.map((t, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className={`bg-card dark:bg-white/5 border border-border dark:border-white/10 p-8 rounded-3xl backdrop-blur-sm shadow-md dark:shadow-none ${i === 1 ? 'md:mt-12' : i === 2 ? 'md:mt-24' : ''}`}
                >
                  <div className="flex gap-1 text-primary mb-6">
                    {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-5 h-5 fill-current" />)}
                  </div>
                  <p className="text-lg italic leading-relaxed mb-8">"{t.quote}"</p>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 border-2 border-border">
                      <AvatarImage src={t.avatar} />
                      <AvatarFallback>{t.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-bold">{t.name}</p>
                      <p className="text-sm text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* MASSIVE CTA */}
        <section className="w-full py-32 px-4 md:px-8 bg-background">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="container mx-auto relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-primary/10 via-primary/5 to-purple-600/10 border border-primary/20"
          >
            <div className="absolute inset-0 opacity-20 mix-blend-overlay"></div>
            <div className="relative z-10 px-6 py-24 md:py-32 text-center flex flex-col items-center">
              <h2 className="font-headline text-5xl font-extrabold tracking-tight sm:text-6xl mb-6 max-w-3xl text-foreground">
                Ready to Launch Your Next Big Idea?
              </h2>
              <p className="mx-auto max-w-2xl text-muted-foreground text-2xl mb-12 font-light">
                Join thousands of developers, designers, and innovators building the future on SynergyHub.
              </p>
              <Button asChild size="lg" className="h-16 px-10 text-xl rounded-2xl bg-foreground text-background hover:bg-foreground/90 shadow-[0_0_40px_rgba(124,92,247,0.3)] transition-all hover:scale-105">
                <Link href="/signup">Start Building Free <ChevronRight className="ml-2 h-6 w-6" /></Link>
              </Button>
              <p className="mt-8 text-sm text-muted-foreground font-medium uppercase tracking-widest">No credit card required</p>
            </div>
          </motion.div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}
