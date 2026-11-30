import SelectField from './SelectField.jsx'
import './ClassFilters.css'

// Section and Student dropdowns above the Class Progress cards, the student
// count (read out by screen readers) and Clear filters while one is set.
// options: from classFilterOptions in classData.js.
function ClassFilters({ sectionId, studentId, options, countText, onSectionChange, onStudentChange, onClear }) {
  const isFiltered = sectionId !== '' || studentId !== ''

  return (
    <div className="class-filters">
      <div className="class-filters__controls">
        <SelectField
          id="class-filter-section"
          label="Section"
          value={sectionId}
          onChange={onSectionChange}
          options={options.sections}
          allLabel="All"
        />
        <SelectField
          label="Student"
          value={studentId}
          onChange={onStudentChange}
          options={options.students}
          allLabel="All"
        />
      </div>
      <div className="class-filters__status">
        <p className="class-filters__count" role="status">
          {countText}
        </p>
        {isFiltered && (
          <button type="button" className="btn btn-ghost class-filters__clear" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}

export default ClassFilters
