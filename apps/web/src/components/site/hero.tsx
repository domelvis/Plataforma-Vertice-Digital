"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DashboardPreview } from "./dashboard-preview";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-24 pt-36 sm:pt-44">
      {/* camadas decorativas */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-navy-900 via-navy-950 to-ink" />
      <div aria-hidden="true" className="grid-blocks absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute left-1/2 top-24 -z-10 size-[520px] -translate-x-1/2 rounded-full bg-azure/25 blur-[140px] animate-pulse-glow" />
      <motion.div
        aria-hidden="true"
        className="absolute -left-24 top-1/3 -z-10 hidden h-80 w-56 rounded-[3rem] bg-linear-to-br from-azure to-navy-800 opacity-80 shadow-[0_0_80px_rgb(37_99_235/0.5)] lg:block animate-float"
      />
      <motion.div
        aria-hidden="true"
        className="absolute -right-24 top-1/4 -z-10 hidden h-96 w-56 rounded-[3rem] bg-linear-to-bl from-cyan/70 via-azure to-navy-800 opacity-80 shadow-[0_0_80px_rgb(34_211_238/0.4)] lg:block animate-float [animation-delay:-3s]"
      />

      <div className="mx-auto max-w-4xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="mb-6 inline-flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-white/60"
        >
          <span className="h-px w-10 bg-linear-to-r from-transparent to-cyan" />
          Engenharia · Dados · IA
          <span className="h-px w-10 bg-linear-to-l from-transparent to-cyan" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease }}
          className="text-balance text-4xl font-semibold leading-[1.05] text-white sm:text-6xl"
        >
          Tecnologia que move seu negócio com <span className="text-gradient">IA e engenharia</span> de verdade
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease }}
          className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-white/65"
        >
          Plataformas web, integrações e agentes de inteligência artificial projetados para escalar — do MVP à produção, com
          segurança e testes desde o primeiro dia.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4, ease }}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button asChild size="lg">
            <Link href="/contato">
              Solicitar proposta <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/portfolio">Ver cases</Link>
          </Button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.55, ease }}
        className="mx-auto mt-16 max-w-5xl px-4"
      >
        <DashboardPreview />
      </motion.div>
    </section>
  );
}
