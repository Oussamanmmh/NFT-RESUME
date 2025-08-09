'use client';
import { motion } from 'framer-motion';

export default function ResumeCard({ resume }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md bg-gradient-to-br from-indigo-100 via-white to-purple-100 dark:from-gray-800 dark:via-gray-900 dark:to-indigo-900 rounded-2xl shadow-lg p-8"
    >
      <div className="flex flex-col items-center gap-2">
        {resume.photo && <img src={typeof resume.photo === 'string' ? resume.photo : URL.createObjectURL(resume.photo)} alt="Profile" className="w-24 h-24 rounded-full object-cover border-2 border-indigo-400 mb-2" />}
        <h2 className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{resume.name}</h2>
      </div>
      <div className="mt-6">
        <h3 className="font-semibold text-lg mb-2">Education</h3>
        <ul className="list-disc ml-6 text-gray-700 dark:text-gray-200">
          {resume.education.map((ed, i) => (
            <li key={i}>{ed.degree} at {ed.school} ({ed.year})</li>
          ))}
        </ul>
      </div>
      <div className="mt-4">
        <h3 className="font-semibold text-lg mb-2">Experience</h3>
        <ul className="list-disc ml-6 text-gray-700 dark:text-gray-200">
          {resume.experience.map((ex, i) => (
            <li key={i}>{ex.role} at {ex.company} ({ex.duration})</li>
          ))}
        </ul>
      </div>
      <div className="mt-4">
        <h3 className="font-semibold text-lg mb-2">Skills</h3>
        <div className="flex flex-wrap gap-2">
          {resume.skills.map((skill, i) => (
            <span key={i} className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">{skill}</span>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <h3 className="font-semibold text-lg mb-2">Projects</h3>
        <ul className="list-disc ml-6 text-gray-700 dark:text-gray-200">
          {resume.projects.map((pr, i) => (
            <li key={i}><span className="font-medium">{pr.title}</span>: {pr.description} {pr.link && (<a href={pr.link} className="text-indigo-500 underline ml-1" target="_blank" rel="noopener noreferrer">[Link]</a>)}</li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
