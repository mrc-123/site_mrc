'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import ScrollReveal from './ScrollReveal';

interface StepData {
  id: string;
  number: string;
  label: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  planTitle: string;
}

const steps: StepData[] = [
  {
    id: 'requirements',
    number: '01',
    label: 'تحديد احتياجك',
    title: 'تحديد احتياجك',
    description: 'حدّد الحي والمساحة التي تناسبك، وتصفّح مشاريع مساكن ضمن خياراتك.',
    image: '/image/planning/planning-brief.jpg',
    imageAlt: 'مخطط معماري وأدوات قياس على طاولة',
    planTitle: 'البحث عن مشروع'
  },
  {
    id: 'selection',
    number: '02',
    label: 'اختيار المشروع',
    title: 'اختيار المشروع',
    description: 'قارن صور المشاريع ومواقعها وحالتها، واطّلع على المجسم التفاعلي للمشاريع التي توفره.',
    image: '/image/planning/site-model.jpg',
    imageAlt: 'مجسم معماري يوضح توزيع المباني والشوارع',
    planTitle: 'استكشاف المشروع'
  },
  {
    id: 'legal',
    number: '03',
    label: 'مراجعة التفاصيل',
    title: 'مراجعة التفاصيل',
    description: 'راجع مواصفات الوحدة ومخططها والسعر المعروض قبل التواصل مع المبيعات.',
    image: '/image/planning/floor-plan-detail.jpg',
    imageAlt: 'لقطة مقرّبة لتفاصيل مخطط معماري',
    planTitle: 'تفاصيل الوحدة'
  },
  {
    id: 'transfer',
    number: '04',
    label: 'تنسيق المعاينة',
    title: 'تنسيق المعاينة',
    description: 'تواصل مع فريق مساكن لترتيب المعاينة والاستفسار عن خطوات الشراء.',
    image: '/image/planning/property-viewing.jpg',
    imageAlt: 'باب مفتوح يكشف صالة شقة سكنية',
    planTitle: 'زيارة المشروع'
  }
];

export default function ServicesFeature() {
  const [activeStepIndex, setActiveStepIndex] = useState(1); // Default to 'اختيار المشروع'
  
  const activeStep = steps[activeStepIndex];

  return (
    <section className="py-16 sm:py-24 bg-[#FFFFFF] border-t border-[#E5E5E5]/70">
      <div className="container-custom">
        {/* Section Header */}
        <ScrollReveal direction="up" distance={18} duration={500}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-12 lg:mb-16">
            <div className="lg:col-span-6">
              <h2 className="text-[32px] sm:text-[44px] font-bold text-[#111111] leading-[1.12] tracking-tight">
                من البحث إلى المعاينة
              </h2>
            </div>
            <div className="lg:col-span-6 lg:pl-12 lg:pt-2">
              <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#595959]">
                تعرّف على مراحل اختيار مشروعك والتواصل مع فريق المبيعات.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Feature Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Active Step Info and Step Selector */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full space-y-10">
            <ScrollReveal direction="up" distance={20} delay={100} duration={600}>
              <div key={activeStep.id} className="transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]">
                <span className="text-[11px] font-mono tracking-widest text-[#888888] uppercase block mb-1">
                  الخطوة {activeStep.number} من 04
                </span>
                <h3 className="text-[28px] sm:text-[34px] font-bold text-[#111111] tracking-tight">
                  {activeStep.title}
                </h3>
                <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#555555] mt-4 font-normal">
                  {activeStep.description}
                </p>

                <div className="mt-7">
                  <Link href="/contact"
                    className="btn-secondary btn-sm"
                  >
                    تواصل معنا
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            {/* Steps Vertical List */}
            <ScrollReveal direction="up" distance={15} delay={200} duration={550}>
              <div 
                role="tablist"
                aria-label="مراحل اختيار المشروع"
                className="pt-6 border-t border-[#F0F0EE] space-y-2.5"
              >
                {steps.map((step, idx) => {
                  const isActive = idx === activeStepIndex;
                  return (
                    <button
                      key={step.id}
                      role="tab"
                      id={`step-tab-${step.id}`}
                      aria-selected={isActive}
                      aria-controls={`step-panel-${step.id}`}
                      onClick={() => setActiveStepIndex(idx)}
                      className={`w-full text-start flex items-center justify-between py-2 px-3 rounded-lg cursor-pointer transition-all duration-200 group ${
                        isActive ? 'bg-[#F6F6F4]' : 'hover:bg-[#FBFBFA]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`text-[11px] font-mono transition-colors ${
                          isActive ? 'text-[#111111] font-bold' : 'text-[#999999]'
                        }`}>
                          {step.number}
                        </span>
                        <span
                          className={`text-[13px] transition-colors ${
                            isActive ? 'text-[#111111] font-semibold' : 'text-[#666666] group-hover:text-[#111111]'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#111111] inline-block animate-pulse" aria-hidden="true"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Architectural Image with Overlaid CAD Floor Plan Card */}
          <div className="lg:col-span-7 relative">
            <ScrollReveal direction="left" distance={24} delay={150} duration={700}>
              <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F6F6F4] shadow-[0_6px_25px_rgba(0,0,0,0.04)] group">
                <Image
                  key={activeStep.image}
                  src={activeStep.image}
                  alt={activeStep.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                />

                {/* Floating Architectural CAD Floor Plan Card */}
                <div className="absolute bottom-4 end-4 sm:bottom-6 sm:end-6 w-44 sm:w-60 bg-white/95 p-2.5 sm:p-3 rounded-lg border border-[#E5E5E5] shadow-xl backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                  <p className="text-xs text-[#595959]">{activeStep.description}</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-[#777777]">
                    <span className="font-semibold text-[#111111] uppercase tracking-wider">
                      {activeStep.planTitle}
                    </span>
                    
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
