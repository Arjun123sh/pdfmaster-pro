"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Shield, Clock, Cloud } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ToolGrid } from "@/components/tools/ToolGrid";

export default function HomePage() {
  return (
    <div className="gradient-mesh min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 text-sm font-medium bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 rounded-full">
              <Zap className="w-4 h-4" />
              Free online PDF tools
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-balance"
          >
            Every tool you need to work with{" "}
            <span className="bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              PDFs
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-[var(--muted-foreground)] mb-8 max-w-2xl mx-auto"
          >
            Merge, split, compress, convert, rotate, unlock, and watermark PDFs with
            just a few clicks. Free, secure, and easy to use.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/tools/merge">
              <Button size="lg" className="gap-2">
                Start with Merge PDF
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/tools">
              <Button variant="outline" size="lg">
                Explore All Tools
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Zap,
              title: "Lightning Fast",
              description: "Process your PDFs in seconds with our optimized tools",
            },
            {
              icon: Shield,
              title: "100% Secure",
              description: "Your files are encrypted and deleted after processing",
            },
            {
              icon: Clock,
              title: "No Registration",
              description: "Start using our tools instantly without signing up",
            },
            {
              icon: Cloud,
              title: "Cloud Processing",
              description: "Works on any device with an internet connection",
            },
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * index }}
              className="glass-card p-6 text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-950 flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-[var(--muted-foreground)]">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tools Grid Section */}
      <section className="container mx-auto px-4 py-16">
        <ToolGrid showPopular={true} showCategories={true} />
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8 md:p-12 text-center"
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Ready to simplify your PDF workflow?
          </h2>
          <p className="text-[var(--muted-foreground)] mb-6 max-w-xl mx-auto">
            Join thousands of users who trust PDFMaster Pro for their daily PDF tasks.
            Sign up for free to unlock more features.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg">Create Free Account</Button>
            </Link>
            <Link href="/tools">
              <Button variant="outline" size="lg">
                Continue as Guest
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
