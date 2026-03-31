import { useEffect, useMemo, useState } from 'react'
import './App.css'
import DynamicForm from './components/DynamicForm'
import SearchFilter from './components/SearchFilter'
import DataTable from './components/DataTable'
import { NotificationContainer } from './components/Notification'

const STORAGE_KEY = 'mediflow-hms-data'
const RS = '\u20B9'

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

const seed = () => {
  const patients = [
    { id: uid(), name: 'Arjun Mehta', age: 34, condition: 'Post-op recovery', contact: '+91 98765 12345', address: 'Banjara Hills', priority: 'High', status: 'Admitted', registeredOn: '2026-03-28' },
    { id: uid(), name: 'Nisha Reddy', age: 27, condition: 'Migraine care', contact: '+91 99887 45678', address: 'Madhapur', priority: 'Medium', status: 'Follow-up', registeredOn: '2026-03-29' },
    { id: uid(), name: 'Rahul Verma', age: 52, condition: 'Cardiac evaluation', contact: '+91 91234 56789', address: 'Gachibowli', priority: 'Critical', status: 'Under Observation', registeredOn: '2026-03-30' }
  ]
  const doctors = [
    { id: uid(), name: 'Dr. Priya Shah', specialization: 'Neurology', contact: '+91 90000 11111', experience: 9, availability: 'Available' },
    { id: uid(), name: 'Dr. Karthik Rao', specialization: 'Cardiology', contact: '+91 90000 22222', experience: 12, availability: 'In Surgery' },
    { id: uid(), name: 'Dr. Sana Ali', specialization: 'Orthopedics', contact: '+91 90000 33333', experience: 7, availability: 'Available' }
  ]
  return {
    patients,
    doctors,
    consultations: [
      { id: uid(), patientId: patients[1].id, doctorId: doctors[0].id, date: '2026-04-01', time: '10:30', notes: 'Medication review', status: 'Scheduled' },
      { id: uid(), patientId: patients[2].id, doctorId: doctors[1].id, date: '2026-04-02', time: '15:00', notes: 'Echo follow-up', status: 'Pending' }
    ],
    operations: [
      { id: uid(), patientId: patients[0].id, doctorId: doctors[2].id, operationType: 'ACL Reconstruction', date: '2026-04-03', theatre: 'OT-2', status: 'Scheduled' }
    ],
    payments: [
      { id: uid(), patientId: patients[0].id, amount: 18500, paymentMethod: 'UPI', description: 'Advance for procedure', date: '2026-03-30', status: 'Paid' },
      { id: uid(), patientId: patients[2].id, amount: 7200, paymentMethod: 'Insurance', description: 'Diagnostics package', date: '2026-03-31', status: 'Pending' }
    ]
  }
}

const defaults = {
  patient: { name: '', age: '', condition: '', contact: '', address: '', priority: 'Medium', status: 'Admitted', registeredOn: '2026-03-31' },
  doctor: { name: '', specialization: '', contact: '', experience: '', availability: 'Available' },
  consultation: { patientId: '', doctorId: '', date: '', time: '', notes: '', status: 'Scheduled' },
  operation: { patientId: '', doctorId: '', operationType: '', date: '', theatre: '', status: 'Scheduled' },
  payment: { patientId: '', amount: '', paymentMethod: 'Cash', description: '', date: '2026-03-31', status: 'Paid' }
}

const tone = (value) => (value || '').toLowerCase().replace(/\s+/g, '-')
const money = (value) => `${RS}${Number(value || 0).toLocaleString('en-IN')}`
const dateLabel = (value) => (value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A')

const getStore = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : seed()
  } catch {
    return seed()
  }
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [consultations, setConsultations] = useState([])
  const [operations, setOperations] = useState([])
  const [payments, setPayments] = useState([])
  const [searchTerms, setSearchTerms] = useState({})
  const [filters, setFilters] = useState({})
  const [notifications, setNotifications] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const data = getStore()
    setPatients(data.patients || [])
    setDoctors(data.doctors || [])
    setConsultations(data.consultations || [])
    setOperations(data.operations || [])
    setPayments(data.payments || [])
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ patients, doctors, consultations, operations, payments }))
  }, [patients, doctors, consultations, operations, payments, ready])

  const notify = (message, type = 'info', duration = 3200) => {
    setNotifications((current) => [...current, { id: uid(), message, type, duration }])
  }

  const lookupPatient = useMemo(() => Object.fromEntries(patients.map((item) => [item.id, item])), [patients])
  const lookupDoctor = useMemo(() => Object.fromEntries(doctors.map((item) => [item.id, item])), [doctors])

  const consultationsView = useMemo(() => consultations.map((item) => ({
    ...item,
    patientName: lookupPatient[item.patientId]?.name || 'Unknown patient',
    doctorName: lookupDoctor[item.doctorId]?.name || 'Unknown doctor',
    doctorSpecialization: lookupDoctor[item.doctorId]?.specialization || 'N/A'
  })), [consultations, lookupDoctor, lookupPatient])

  const operationsView = useMemo(() => operations.map((item) => ({
    ...item,
    patientName: lookupPatient[item.patientId]?.name || 'Unknown patient',
    doctorName: lookupDoctor[item.doctorId]?.name || 'Unknown doctor'
  })), [operations, lookupDoctor, lookupPatient])

  const paymentsView = useMemo(() => payments.map((item) => ({
    ...item,
    patientName: lookupPatient[item.patientId]?.name || 'Unknown patient'
  })), [payments, lookupPatient])

  const records = { patients, doctors, consultations, operations, payments }

  const setSearch = (key, value) => setSearchTerms((current) => ({ ...current, [key]: value }))
  const setEntityFilters = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  const filtered = (items, key) => {
    const term = (searchTerms[key] || '').trim().toLowerCase()
    const active = filters[key] || {}
    return items.filter((item) => {
      const searchOk = !term || Object.values(item).some((value) => String(value ?? '').toLowerCase().includes(term))
      const filterOk = Object.entries(active).every(([name, value]) => !value || String(item[name] ?? '').toLowerCase() === String(value).toLowerCase())
      return searchOk && filterOk
    })
  }

  const removeNotification = (id) => setNotifications((current) => current.filter((item) => item.id !== id))

  const destroy = (entity, id) => {
    if (entity === 'patients') {
      if (consultations.some((item) => item.patientId === id) || operations.some((item) => item.patientId === id) || payments.some((item) => item.patientId === id)) {
        notify('Delete linked consultations, operations, and payments first.', 'warning')
        return
      }
      setPatients((current) => current.filter((item) => item.id !== id))
    }
    if (entity === 'doctors') {
      if (consultations.some((item) => item.doctorId === id) || operations.some((item) => item.doctorId === id)) {
        notify('Delete linked consultations and operations first.', 'warning')
        return
      }
      setDoctors((current) => current.filter((item) => item.id !== id))
    }
    if (entity === 'consultations') setConsultations((current) => current.filter((item) => item.id !== id))
    if (entity === 'operations') setOperations((current) => current.filter((item) => item.id !== id))
    if (entity === 'payments') setPayments((current) => current.filter((item) => item.id !== id))
    notify('Record deleted successfully.', 'success')
  }

  const submitters = {
    patient: (data, reset) => {
      setPatients((current) => [{ id: uid(), ...data, age: Number(data.age) }, ...current])
      notify(`Patient record created for ${data.name}.`, 'success')
      reset(defaults.patient)
    },
    doctor: (data, reset) => {
      setDoctors((current) => [{ id: uid(), ...data, experience: Number(data.experience) }, ...current])
      notify(`Doctor profile created for ${data.name}.`, 'success')
      reset(defaults.doctor)
    },
    consultation: (data, reset) => {
      setConsultations((current) => [{ id: uid(), ...data }, ...current])
      notify('Consultation scheduled successfully.', 'success')
      reset(defaults.consultation)
    },
    operation: (data, reset) => {
      setOperations((current) => [{ id: uid(), ...data }, ...current])
      notify('Operation scheduled successfully.', 'success')
      reset(defaults.operation)
    },
    payment: (data, reset) => {
      setPayments((current) => [{ id: uid(), ...data, amount: Number(data.amount) }, ...current])
      notify('Payment recorded successfully.', 'success')
      reset(defaults.payment)
    }
  }

  const patientOptions = patients.map((item) => ({ label: item.name, value: item.id }))
  const doctorOptions = doctors.map((item) => ({ label: `${item.name} - ${item.specialization}`, value: item.id }))

  const forms = {
    patients: [
      { name: 'name', label: 'Patient name', type: 'text', required: true, placeholder: 'Enter full name' },
      { name: 'age', label: 'Age', type: 'number', required: true, min: 0, placeholder: 'Age in years' },
      { name: 'condition', label: 'Condition', type: 'text', required: true, placeholder: 'Primary condition' },
      { name: 'contact', label: 'Contact', type: 'text', required: true, placeholder: 'Phone number' },
      { name: 'address', label: 'Address', type: 'text', required: true, placeholder: 'Residential address' },
      { name: 'priority', label: 'Priority', type: 'select', required: true, options: ['Critical', 'High', 'Medium', 'Low'].map((value) => ({ label: value, value })) },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['Admitted', 'Follow-up', 'Discharged', 'Under Observation'].map((value) => ({ label: value, value })) },
      { name: 'registeredOn', label: 'Registered on', type: 'date', required: true }
    ],
    doctors: [
      { name: 'name', label: 'Doctor name', type: 'text', required: true, placeholder: 'Enter doctor name' },
      { name: 'specialization', label: 'Specialization', type: 'text', required: true, placeholder: 'Neurology, Cardiology...' },
      { name: 'contact', label: 'Contact', type: 'text', required: true, placeholder: 'Phone number' },
      { name: 'experience', label: 'Experience', type: 'number', required: true, min: 0, placeholder: 'Years' },
      { name: 'availability', label: 'Availability', type: 'select', required: true, options: ['Available', 'Busy', 'On Leave', 'In Surgery'].map((value) => ({ label: value, value })) }
    ],
    consultations: [
      { name: 'patientId', label: 'Patient', type: 'select', required: true, options: patientOptions, placeholder: 'Select patient' },
      { name: 'doctorId', label: 'Doctor', type: 'select', required: true, options: doctorOptions, placeholder: 'Select doctor' },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'time', label: 'Time', type: 'time', required: true },
      { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Visit purpose or notes' },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['Scheduled', 'Pending', 'Completed', 'Cancelled'].map((value) => ({ label: value, value })) }
    ],
    operations: [
      { name: 'patientId', label: 'Patient', type: 'select', required: true, options: patientOptions, placeholder: 'Select patient' },
      { name: 'doctorId', label: 'Lead doctor', type: 'select', required: true, options: doctorOptions, placeholder: 'Select doctor' },
      { name: 'operationType', label: 'Operation type', type: 'text', required: true, placeholder: 'Procedure name' },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'theatre', label: 'Theatre', type: 'text', required: true, placeholder: 'OT-1, OT-2...' },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'].map((value) => ({ label: value, value })) }
    ],
    payments: [
      { name: 'patientId', label: 'Patient', type: 'select', required: true, options: patientOptions, placeholder: 'Select patient' },
      { name: 'amount', label: 'Amount', type: 'number', required: true, min: 0, step: '0.01', placeholder: 'Bill amount' },
      { name: 'paymentMethod', label: 'Payment method', type: 'select', required: true, options: ['Cash', 'Card', 'UPI', 'Insurance'].map((value) => ({ label: value, value })) },
      { name: 'description', label: 'Description', type: 'text', required: true, placeholder: 'What the bill is for' },
      { name: 'date', label: 'Payment date', type: 'date', required: true },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['Paid', 'Pending', 'Refunded'].map((value) => ({ label: value, value })) }
    ]
  }

  const columns = {
    patients: [
      { key: 'name', label: 'Patient' },
      { key: 'age', label: 'Age' },
      { key: 'condition', label: 'Condition' },
      { key: 'priority', label: 'Priority', render: (value) => <span className={`status ${tone(value)}`}>{value}</span> },
      { key: 'status', label: 'Status', render: (value) => <span className={`status ${tone(value)}`}>{value}</span> },
      { key: 'registeredOn', label: 'Registered', type: 'date' }
    ],
    doctors: [
      { key: 'name', label: 'Doctor' },
      { key: 'specialization', label: 'Specialization' },
      { key: 'contact', label: 'Contact' },
      { key: 'experience', label: 'Experience', render: (value) => `${value} yrs` },
      { key: 'availability', label: 'Availability', render: (value) => <span className={`status ${tone(value)}`}>{value}</span> }
    ],
    consultations: [
      { key: 'patientName', label: 'Patient' },
      { key: 'doctorName', label: 'Doctor' },
      { key: 'doctorSpecialization', label: 'Specialization' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'time', label: 'Time' },
      { key: 'status', label: 'Status', render: (value) => <span className={`status ${tone(value)}`}>{value}</span> }
    ],
    operations: [
      { key: 'operationType', label: 'Procedure' },
      { key: 'patientName', label: 'Patient' },
      { key: 'doctorName', label: 'Doctor' },
      { key: 'theatre', label: 'Theatre' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'status', label: 'Status', render: (value) => <span className={`status ${tone(value)}`}>{value}</span> }
    ],
    payments: [
      { key: 'patientName', label: 'Patient' },
      { key: 'amount', label: 'Amount', type: 'currency' },
      { key: 'paymentMethod', label: 'Method' },
      { key: 'description', label: 'Description' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'status', label: 'Status', render: (value) => <span className={`status ${tone(value)}`}>{value}</span> }
    ]
  }

  const filterOptions = {
    patients: [
      { key: 'priority', label: 'Priority', type: 'select', options: ['Critical', 'High', 'Medium', 'Low'].map((value) => ({ label: value, value })) },
      { key: 'status', label: 'Status', type: 'select', options: ['Admitted', 'Follow-up', 'Discharged', 'Under Observation'].map((value) => ({ label: value, value })) }
    ],
    doctors: [{ key: 'availability', label: 'Availability', type: 'select', options: ['Available', 'Busy', 'On Leave', 'In Surgery'].map((value) => ({ label: value, value })) }],
    consultations: [{ key: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'Pending', 'Completed', 'Cancelled'].map((value) => ({ label: value, value })) }],
    operations: [{ key: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'].map((value) => ({ label: value, value })) }],
    payments: [
      { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Pending', 'Refunded'].map((value) => ({ label: value, value })) },
      { key: 'paymentMethod', label: 'Method', type: 'select', options: ['Cash', 'Card', 'UPI', 'Insurance'].map((value) => ({ label: value, value })) }
    ]
  }

  const sections = {
    patients: { title: 'Patient records', text: 'Create and manage patient profiles with live priority and status.', submit: 'Add patient', data: records.patients, formKey: 'patient' },
    doctors: { title: 'Doctor directory', text: 'Track specialists, contact details, and live availability.', submit: 'Add doctor', data: records.doctors, formKey: 'doctor' },
    consultations: { title: 'Consultation scheduling', text: 'Book and monitor consultations with patient-doctor links.', submit: 'Schedule consultation', data: consultationsView, formKey: 'consultation', locked: !patients.length || !doctors.length },
    operations: { title: 'Operation planning', text: 'Manage procedures, theatres, and surgical status updates.', submit: 'Schedule operation', data: operationsView, formKey: 'operation', locked: !patients.length || !doctors.length },
    payments: { title: 'Payments and billing', text: 'Record payments and highlight pending collections.', submit: 'Record payment', data: paymentsView, formKey: 'payment', locked: !patients.length }
  }

  const stats = [
    { label: 'Patients', value: patients.length, tone: 'teal' },
    { label: 'Doctors Available', value: doctors.filter((item) => item.availability === 'Available').length, tone: 'sky' },
    { label: 'Consultations', value: consultations.length, tone: 'amber' },
    { label: 'Operations Active', value: operations.filter((item) => ['Scheduled', 'In Progress'].includes(item.status)).length, tone: 'rose' },
    { label: 'Revenue Tracked', value: money(payments.reduce((sum, item) => sum + Number(item.amount || 0), 0)), tone: 'navy' },
    { label: 'Pending Bills', value: payments.filter((item) => item.status === 'Pending').length, tone: 'slate' }
  ]

  const recent = [
    ...patients.map((item) => ({ id: item.id, title: `Patient added: ${item.name}`, detail: `${item.condition} | ${item.status}`, date: item.registeredOn })),
    ...consultationsView.map((item) => ({ id: item.id, title: `Consultation: ${item.patientName}`, detail: `${item.doctorName} | ${item.status}`, date: item.date })),
    ...operationsView.map((item) => ({ id: item.id, title: `Operation: ${item.operationType}`, detail: `${item.patientName} | ${item.status}`, date: item.date })),
    ...paymentsView.map((item) => ({ id: item.id, title: `Payment: ${money(item.amount)}`, detail: `${item.patientName} | ${item.status}`, date: item.date }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6)

  const renderSection = (key) => {
    const section = sections[key]
    return (
      <section className="entity-section">
        <div className="section-heading">
          <div>
            <h2>{section.title}</h2>
            <p>{section.text}</p>
          </div>
        </div>
        <div className="content-grid">
          <div className="panel">
            <div className="panel-header">
              <h3>{section.submit}</h3>
              <p>{section.locked ? 'Add required linked records first to unlock this form.' : 'Each entry updates the dashboard instantly and stays saved locally.'}</p>
            </div>
            <DynamicForm
              fields={forms[key]}
              initialValues={defaults[section.formKey]}
              onSubmit={submitters[section.formKey]}
              submitLabel={section.submit}
              disabled={section.locked}
            />
          </div>
          <div className="panel wide-panel">
            <div className="panel-header">
              <h3>Live records</h3>
              <p>Search and filter the current workspace data.</p>
            </div>
            <SearchFilter
              placeholder={`Search ${key}...`}
              filterOptions={filterOptions[key]}
              onSearch={(value) => setSearch(key, value)}
              onFilter={(value) => setEntityFilters(key, value)}
            />
            <DataTable
              data={filtered(section.data, key)}
              columns={columns[key]}
              onDelete={(id) => destroy(key, id)}
              itemsPerPage={6}
            />
          </div>
        </div>
      </section>
    )
  }

  if (!ready) {
    return <div className="loading-screen">Preparing MediFlow workspace...</div>
  }

  return (
    <div className="app-shell">
      <NotificationContainer notifications={notifications} removeNotification={removeNotification} />
      <header className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Dynamic hospital workspace</span>
          <h1>MediFlow Hospital Management System</h1>
          <p>A fully client-side project with live CRUD flows, linked records, dashboard insights, search, filters, and browser persistence.</p>
        </div>
        <div className="hero-actions">
          <button className="primary-btn" onClick={() => setActiveTab('patients')}>Start with patients</button>
          <button className="secondary-btn" onClick={() => {
            const data = seed()
            setPatients(data.patients)
            setDoctors(data.doctors)
            setConsultations(data.consultations)
            setOperations(data.operations)
            setPayments(data.payments)
            notify('Demo data restored.', 'success')
          }}>Restore demo data</button>
          <button className="ghost-btn" onClick={() => {
            if (!window.confirm('Clear all records and start fresh?')) return
            setPatients([])
            setDoctors([])
            setConsultations([])
            setOperations([])
            setPayments([])
            notify('All records cleared.', 'warning')
          }}>Clear workspace</button>
        </div>
      </header>

      <nav className="top-nav">
        {['dashboard', 'patients', 'doctors', 'consultations', 'operations', 'payments'].map((key) => (
          <button key={key} className={activeTab === key ? 'active' : ''} onClick={() => setActiveTab(key)}>
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </button>
        ))}
      </nav>

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <section className="dashboard">
            <div className="section-heading">
              <div>
                <h2>Operations overview</h2>
                <p>Track care delivery, scheduling pressure, and billing momentum from one place.</p>
              </div>
            </div>
            <div className="stats-grid">
              {stats.map((stat) => (
                <article key={stat.label} className={`stat-card accent-${stat.tone}`}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </article>
              ))}
            </div>
            <div className="dashboard-grid">
              <div className="panel">
                <div className="panel-header">
                  <h3>Recent activity</h3>
                  <p>The latest updates across patients, care, and billing.</p>
                </div>
                <div className="activity-list">
                  {recent.length === 0 ? <p className="empty-state">No activity yet. Add a record to get started.</p> : recent.map((item) => (
                    <div key={`${item.title}-${item.id}`} className="activity-item">
                      <div>
                        <h4>{item.title}</h4>
                        <p>{item.detail}</p>
                      </div>
                      <span>{dateLabel(item.date)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="panel">
                <div className="panel-header">
                  <h3>Quick insights</h3>
                  <p>Small signals that help with prioritization.</p>
                </div>
                <div className="insight-stack">
                  <div className="insight-card"><span>Critical patients</span><strong>{patients.filter((item) => item.priority === 'Critical').length}</strong></div>
                  <div className="insight-card"><span>Pending consultations</span><strong>{consultations.filter((item) => item.status === 'Pending').length}</strong></div>
                  <div className="insight-card"><span>Pending payments</span><strong>{payments.filter((item) => item.status === 'Pending').length}</strong></div>
                  <div className="insight-card"><span>Doctors in surgery</span><strong>{doctors.filter((item) => item.availability === 'In Surgery').length}</strong></div>
                </div>
              </div>
            </div>
          </section>
        )}
        {activeTab !== 'dashboard' && renderSection(activeTab)}
      </main>
    </div>
  )
}

export default App
