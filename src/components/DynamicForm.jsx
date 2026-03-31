import { useEffect, useState } from 'react'

const getEmptyErrors = (fields) => Object.fromEntries(fields.map((field) => [field.name, '']))

const DynamicForm = ({ fields, initialValues, onSubmit, submitLabel, disabled = false }) => {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState(getEmptyErrors(fields))

  useEffect(() => {
    setValues(initialValues)
    setErrors(getEmptyErrors(fields))
  }, [fields, initialValues])

  const handleChange = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    fields.forEach((field) => {
      const value = values[field.name]
      if (field.required && !String(value ?? '').trim()) {
        nextErrors[field.name] = `${field.label} is required`
      }
      if (field.type === 'number' && value !== '' && Number(value) < Number(field.min || 0)) {
        nextErrors[field.name] = `${field.label} must be ${field.min || 0} or more`
      }
    })
    setErrors((current) => ({ ...current, ...getEmptyErrors(fields), ...nextErrors }))
    return Object.keys(nextErrors).length === 0
  }

  const reset = (nextValues = initialValues) => {
    setValues(nextValues)
    setErrors(getEmptyErrors(fields))
  }

  const submit = (event) => {
    event.preventDefault()
    if (disabled || !validate()) return
    onSubmit(values, reset)
  }

  const renderField = (field) => {
    const common = {
      id: field.name,
      name: field.name,
      disabled,
      value: values[field.name] ?? '',
      onChange: (event) => handleChange(field.name, event.target.value),
      placeholder: field.placeholder
    }

    return (
      <div key={field.name} className="form-field">
        <label htmlFor={field.name}>{field.label}{field.required ? ' *' : ''}</label>
        {field.type === 'select' ? (
          <select {...common}>
            <option value="">{field.placeholder || `Select ${field.label}`}</option>
            {(field.options || []).map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        ) : field.type === 'textarea' ? (
          <textarea {...common} rows="4" />
        ) : (
          <input {...common} type={field.type} min={field.min} step={field.step} />
        )}
        {errors[field.name] ? <span className="error-message">{errors[field.name]}</span> : null}
      </div>
    )
  }

  return (
    <form className="dynamic-form" onSubmit={submit}>
      {fields.map(renderField)}
      <button type="submit" className="submit-btn" disabled={disabled}>
        {disabled ? 'Unavailable' : submitLabel}
      </button>
    </form>
  )
}

export default DynamicForm
