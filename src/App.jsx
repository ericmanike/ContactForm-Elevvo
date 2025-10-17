import { useEffect, useMemo, useState } from 'react'

function App() {
  const [companies, setCompanies] = useState([])
  const [internships, setInternships] = useState([])
  const [companyForm, setCompanyForm] = useState({ name: '', website: '' })
  const [internshipForm, setInternshipForm] = useState({
    companyId: '',
    title: '',
    description: '',
    location: '',
    isRemote: false,
    stipend: '',
    deadline: ''
  })
  const [applicationForm, setApplicationForm] = useState({
    internshipId: '',
    fullName: '',
    email: '',
    coverLetter: '',
    resume: null
  })
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetch('/api/internships').then(r => r.json()).then(setInternships).catch(() => {})
  }, [])

  const internshipsByCompany = useMemo(() => {
    const map = {}
    for (const it of internships) {
      const key = `${it.company_id}:${it.company_name}`
      if (!map[key]) map[key] = []
      map[key].push(it)
    }
    return map
  }, [internships])

  async function createCompany(e) {
    e.preventDefault()
    const res = await fetch('/api/companies', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(companyForm)
    })
    if (!res.ok) return setMessage('Failed to create company')
    const data = await res.json()
    setCompanies(prev => [...prev, data])
    setCompanyForm({ name: '', website: '' })
    setMessage('Company created')
  }

  async function createInternship(e) {
    e.preventDefault()
    const res = await fetch('/api/internships', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(internshipForm)
    })
    if (!res.ok) return setMessage('Failed to post internship')
    setMessage('Internship posted')
    const list = await (await fetch('/api/internships')).json()
    setInternships(list)
    setInternshipForm({ companyId: '', title: '', description: '', location: '', isRemote: false, stipend: '', deadline: '' })
  }

  async function submitApplication(e) {
    e.preventDefault()
    const form = new FormData()
    for (const [k, v] of Object.entries(applicationForm)) {
      if (k === 'resume') {
        if (v) form.append('resume', v)
      } else {
        form.append(k, v)
      }
    }
    const res = await fetch('/api/applications', { method: 'POST', body: form })
    if (!res.ok) return setMessage('Failed to apply')
    setMessage('Application submitted')
    setApplicationForm({ internshipId: '', fullName: '', email: '', coverLetter: '', resume: null })
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold">Internship Portal</h1>
          {message && (
            <div className="px-3 py-2 rounded-lg bg-emerald-600 text-white">{message}</div>
          )}
        </header>

        <section className="grid md:grid-cols-2 gap-6">
          <div className="card p-5 space-y-4">
            <h2 className="text-xl font-medium">Post a Company</h2>
            <form onSubmit={createCompany} className="space-y-3">
              <input className="input" placeholder="Company name" value={companyForm.name} onChange={e => setCompanyForm({ ...companyForm, name: e.target.value })} required />
              <input className="input" placeholder="Website (optional)" value={companyForm.website} onChange={e => setCompanyForm({ ...companyForm, website: e.target.value })} />
              <button className="btn" type="submit">Create company</button>
            </form>
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="text-xl font-medium">Post an Internship</h2>
            <form onSubmit={createInternship} className="space-y-3">
              <input className="input" placeholder="Company ID" value={internshipForm.companyId} onChange={e => setInternshipForm({ ...internshipForm, companyId: e.target.value })} required />
              <input className="input" placeholder="Title" value={internshipForm.title} onChange={e => setInternshipForm({ ...internshipForm, title: e.target.value })} required />
              <textarea className="textarea" placeholder="Description" value={internshipForm.description} onChange={e => setInternshipForm({ ...internshipForm, description: e.target.value })} required />
              <div className="grid grid-cols-2 gap-3">
                <input className="input" placeholder="Location" value={internshipForm.location} onChange={e => setInternshipForm({ ...internshipForm, location: e.target.value })} />
                <input className="input" placeholder="Stipend (optional)" value={internshipForm.stipend} onChange={e => setInternshipForm({ ...internshipForm, stipend: e.target.value })} />
              </div>
              <div className="flex items-center gap-3">
                <input id="remote" type="checkbox" checked={internshipForm.isRemote} onChange={e => setInternshipForm({ ...internshipForm, isRemote: e.target.checked })} />
                <label htmlFor="remote">Remote</label>
              </div>
              <input className="input" type="date" value={internshipForm.deadline} onChange={e => setInternshipForm({ ...internshipForm, deadline: e.target.value })} />
              <button className="btn" type="submit">Post internship</button>
            </form>
          </div>
        </section>

        <section className="card p-5 space-y-4">
          <h2 className="text-xl font-medium">Open Internships</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {Object.entries(internshipsByCompany).map(([key, list]) => {
              const [companyId, companyName] = key.split(':')
              return (
                <div key={key} className="border border-neutral-700 rounded-lg p-4">
                  <div className="font-medium mb-2">{companyName} <span className="text-xs text-neutral-400">(ID {companyId})</span></div>
                  <ul className="space-y-2">
                    {list.map(it => (
                      <li key={it.id} className="p-3 rounded-lg bg-neutral-800">
                        <div className="font-medium">{it.title}</div>
                        <div className="text-sm text-neutral-300">{it.location || (it.is_remote ? 'Remote' : '')}</div>
                        <div className="text-sm text-neutral-400">Deadline: {it.deadline || '—'}</div>
                        <details className="mt-2">
                          <summary className="cursor-pointer text-indigo-400">Applications</summary>
                          <AdminApplications internshipId={it.id} />
                        </details>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>

        <section className="card p-5 space-y-4">
          <h2 className="text-xl font-medium">Apply to an Internship</h2>
          <form onSubmit={submitApplication} className="space-y-3">
            <input className="input" placeholder="Internship ID" value={applicationForm.internshipId} onChange={e => setApplicationForm({ ...applicationForm, internshipId: e.target.value })} required />
            <div className="grid md:grid-cols-2 gap-3">
              <input className="input" placeholder="Full name" value={applicationForm.fullName} onChange={e => setApplicationForm({ ...applicationForm, fullName: e.target.value })} required />
              <input type="email" className="input" placeholder="Email" value={applicationForm.email} onChange={e => setApplicationForm({ ...applicationForm, email: e.target.value })} required />
            </div>
            <textarea className="textarea" placeholder="Cover letter (optional)" value={applicationForm.coverLetter} onChange={e => setApplicationForm({ ...applicationForm, coverLetter: e.target.value })} />
            <input className="input" type="file" accept=".pdf,.doc,.docx" onChange={e => setApplicationForm({ ...applicationForm, resume: e.target.files?.[0] || null })} />
            <button className="btn" type="submit">Submit application</button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default App

function AdminApplications({ internshipId }) {
  const [apps, setApps] = useState(null)
  useEffect(() => {
    fetch(`/api/internships/${internshipId}/applications`).then(r => r.json()).then(setApps).catch(() => setApps([]))
  }, [internshipId])
  if (!apps) return <div className="text-sm text-neutral-400">Loading...</div>
  if (apps.length === 0) return <div className="text-sm text-neutral-400">No applications yet.</div>
  return (
    <ul className="mt-2 space-y-2">
      {apps.map(a => (
        <li key={a.id} className="text-sm bg-neutral-900 p-2 rounded">
          <div className="font-medium">{a.full_name} <span className="text-neutral-400">({a.email})</span></div>
          {a.resume_path && (
            <a className="text-indigo-400 hover:underline" href={a.resume_path} target="_blank" rel="noreferrer">Resume</a>
          )}
          {a.cover_letter && (
            <p className="text-neutral-300 mt-1 whitespace-pre-wrap">{a.cover_letter}</p>
          )}
        </li>
      ))}
    </ul>
  )
}
