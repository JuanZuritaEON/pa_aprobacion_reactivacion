import './InputCheck.css'

const Checkbox = ({ label, value, onChange }: any) => {
  return (
    <label className="pa_apr_checkBox">
      <input className='pa_apr_typeCheckBox' type="checkbox" checked={value} onChange={onChange} />
      {label}
    </label>
  );
}

export default Checkbox