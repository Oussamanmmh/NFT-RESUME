'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ResumeFormStep from './ResumeFormStep';
import { useLanguage } from './Providers';

const defaultSteps = [
  'Personal',
  'Education',
  'Experience',
  'Skills',
  'Projects',
  'Preview',
];

export default function ResumeBuilder() {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    photo: null,
    education: [],
    experience: [],
    skills: [],
    projects: [],
  });

  const steps = t?.builder?.steps || defaultSteps;

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));
  const updateForm = (data) => setForm((f) => ({ ...f, ...data }));

  if (!t) return null;

  return (
    <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 mt-8 animate-in fade-in">
      <div className="flex items-center justify-between mb-8">
        <div className="flex gap-2">
          {steps.map((label, i) => (
            <div key={label} className={`h-2 w-8 rounded-full ${i <= step ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'} transition-all`} />
          ))}
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400">{t.builder.stepLabel || 'Step'} {step + 1} / {steps.length}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.4 }}
        >
          <ResumeFormStep
            step={step}
            form={form}
            updateForm={updateForm}
            next={next}
            prev={prev}
            isLast={step === steps.length - 1}
            isFirst={step === 0}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
