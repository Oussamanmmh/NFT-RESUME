'use client';
import { useState } from 'react';

export default function ResumeForm({ onChange, initial }) {
  const [data, setData] = useState({
    name: initial.name || '',
    photo: null,
    education: Array.isArray(initial.education) ? initial.education : [],
    experience: Array.isArray(initial.experience) ? initial.experience : [],
    skills: Array.isArray(initial.skills) ? initial.skills : [],
    projects: Array.isArray(initial.projects) ? initial.projects : []
  });

  function update(path, value) {
    const next = { ...data };
    path.reduce((acc, key, idx) => {
      if (idx === path.length - 1) {
        acc[key] = value;
      } else {
        acc[key] = Array.isArray(acc[key]) ? [...acc[key]] : { ...acc[key] };
      }
      return acc[key];
    }, next);
    setData(next);
    onChange(next);
  }

  function addItem(section, template) {
    const arr = [...data[section], template];
    update([section], arr);
  }
  function removeItem(section, idx) {
    const arr = data[section].filter((_, i) => i !== idx);
    update([section], arr);
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-white/60 dark:bg-gray-800/60 backdrop-blur rounded-2xl p-6 shadow-md space-y-8">
      <div>
        <label className="block text-sm font-medium mb-1">Name</label>
        <input value={data.name} onChange={e => update(['name'], e.target.value)} className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>

      <Section title="Education" add={() => addItem('education', { school: '', degree: '', year: '' })}>
        {data.education.map((ed, i) => (
          <div key={i} className="grid grid-cols-3 gap-2 items-start">
            <input placeholder="School" value={ed.school} onChange={e => update(['education', i, 'school'], e.target.value)} className="input" />
            <input placeholder="Degree" value={ed.degree} onChange={e => update(['education', i, 'degree'], e.target.value)} className="input" />
            <div className="flex gap-2">
              <input placeholder="Year" value={ed.year} onChange={e => update(['education', i, 'year'], e.target.value)} className="input flex-1" />
              <button onClick={() => removeItem('education', i)} className="btn-danger">✕</button>
            </div>
          </div>
        ))}
      </Section>

      <Section title="Experience" add={() => addItem('experience', { company: '', role: '', duration: '' })}>
        {data.experience.map((ex, i) => (
          <div key={i} className="grid grid-cols-3 gap-2 items-start">
            <input placeholder="Company" value={ex.company} onChange={e => update(['experience', i, 'company'], e.target.value)} className="input" />
            <input placeholder="Role" value={ex.role} onChange={e => update(['experience', i, 'role'], e.target.value)} className="input" />
            <div className="flex gap-2">
              <input placeholder="Duration" value={ex.duration} onChange={e => update(['experience', i, 'duration'], e.target.value)} className="input flex-1" />
              <button onClick={() => removeItem('experience', i)} className="btn-danger">✕</button>
            </div>
          </div>
        ))}
      </Section>

      <Section title="Skills" add={() => addItem('skills', '')}>
        {data.skills.map((sk, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input placeholder="Skill" value={sk} onChange={e => update(['skills', i], e.target.value)} className="input flex-1" />
            <button onClick={() => removeItem('skills', i)} className="btn-danger">✕</button>
          </div>
        ))}
      </Section>

      <Section title="Projects" add={() => addItem('projects', { title: '', description: '', link: '' })}>
        {data.projects.map((pr, i) => (
          <div key={i} className="space-y-2 bg-gray-50 dark:bg-gray-700/40 p-3 rounded-md">
            <div className="grid grid-cols-3 gap-2">
              <input placeholder="Title" value={pr.title} onChange={e => update(['projects', i, 'title'], e.target.value)} className="input" />
              <input placeholder="Link (optional)" value={pr.link} onChange={e => update(['projects', i, 'link'], e.target.value)} className="input col-span-2" />
            </div>
            <textarea placeholder="Description" value={pr.description} onChange={e => update(['projects', i, 'description'], e.target.value)} className="input w-full h-20" />
            <div className="text-right">
              <button onClick={() => removeItem('projects', i)} className="btn-danger text-sm">Remove</button>
            </div>
          </div>
        ))}
      </Section>
    </div>
  );
}

function Section({ title, add, children }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">{title}</h3>
        <button onClick={add} className="px-3 py-1 text-sm rounded-md bg-indigo-500 text-white hover:bg-indigo-600">Add</button>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

// Tailwind utility classes used above: define short aliases via app globals if desired
// If not present, these classNames are standard Tailwind; .input and .btn-danger can be defined globally or replaced:
// For simplicity, we inline minimal styles here using existing Tailwind primitives.
// You may add these utilities to globals.css if you want reuse.
// .input: px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 outline-none focus:ring-2 focus:ring-indigo-400 w-full
// .btn-danger: px-2 py-1 rounded-md bg-rose-500 text-white hover:bg-rose-600
