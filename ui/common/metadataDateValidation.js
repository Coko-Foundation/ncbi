import moment from 'moment'

export function ValidDateCheck(val) {
  const { month, year, day } = val

  const date = [
    { value: month, pattern: 'MM' },
    { value: day, pattern: 'DD' },
    { value: year, pattern: 'YYYY' },
  ]

  const results = []
  const datePattern = []
  let inValid = false

  date.forEach(element => {
    if (element.value) {
      results.push(element.value)
      datePattern.push(element.pattern)
    }
  })

  inValid = moment(results.join('-'), datePattern.join('-'), true).isValid()

  return results.length > 0 ? inValid : !inValid
}

export function DayValidation(val) {
  const { year, month, day } = val
  let isValid = false

  if (!year && !month && day) {
    isValid = moment(year, 'YYYY', true).isValid()
  } else {
    isValid = true
  }

  return isValid
}

export function DayYearValidation(val) {
  const { month, year, day } = val
  let isValid = false

  if (day && year && !month) {
    isValid =
      moment(month, 'MM', true).isValid() &&
      moment(year, 'YYYY', true).isValid()
  } else {
    isValid = true
  }

  return isValid
}

export function MonthValidation(val) {
  const { month, year, day } = val
  let isValid = false

  if (!day && !year && month) {
    isValid =
      moment(month, 'MM', true).isValid() &&
      moment(year, 'YYYY', true).isValid()
  } else if (day && month) {
    isValid = moment(year, 'YYYY', true).isValid()
  } else {
    isValid = true
  }

  return isValid
}

export function DateOfPublication(val, parent) {
  const { publicationDateType } = parent
  if (!publicationDateType) return false

  const type = publicationDateType.split('-')[0]
  const isDate = type === 'pub'
  const isDateRange = type === 'pubr'

  let isValid = false

  // validate rage is either first year only (can include month), years range, or month-year range
  if (isDateRange) {
    const { startMonth, startYear, endMonth, endYear } = val

    if (endYear || endMonth || startMonth || startYear) {
      isValid =
        moment(startYear, 'YYYY', true).isValid() ||
        moment(endMonth, 'MM', true).isValid() ||
        moment(endYear, 'YYYY', true).isValid() ||
        moment(startMonth, 'MM', true).isValid()
    }
  }

  if (isDate) {
    const { year, month, day } = val

    isValid =
      moment(year, 'YYYY', true).isValid() ||
      moment(month, 'MM', true).isValid() ||
      moment(day, 'DD', true).isValid()
  }

  return isValid
}

export function PublicationMonthYearValidation(val, parent) {
  const { publicationDateType } = parent
  if (!publicationDateType) return false

  const { day, month, year } = val
  const type = publicationDateType.split('-')[0]
  const isDate = type === 'pub'
  let isValid = false

  if (isDate) {
    if (!day && !year && month) {
      isValid =
        moment(month, 'MM', true).isValid() &&
        moment(year, 'YYYY', true).isValid()
    } else if (day && month) {
      isValid = moment(year, 'YYYY', true).isValid()
    } else {
      isValid = true
    }
  } else {
    isValid = true
  }

  return isValid
}

export function PublicationStartRangeValidation(val, parent) {
  const { publicationDateType } = parent
  if (!publicationDateType) return false

  const { startMonth, startYear, endMonth, endYear } = val

  const type = publicationDateType.split('-')[0]
  const isDateRange = type === 'pubr'
  let isValid = false

  if (isDateRange) {
    if (!startMonth && !startYear && !endMonth && endYear) {
      isValid =
        moment(endYear, 'YYYY', true).isValid() &&
        moment(startYear, 'YYYY', true).isValid()
    } else if (!startMonth && !startYear && endMonth && endYear) {
      isValid =
        moment(startYear, 'YYYY', true).isValid() &&
        moment(startMonth, 'MM', true).isValid()
    } else {
      isValid = true
    }
  } else {
    isValid = true
  }

  return isValid
}

export function PublicationYearValidation(val, parent) {
  const { publicationDateType } = parent
  if (!publicationDateType) return false

  const { startMonth, startYear, endMonth, endYear } = val

  const type = publicationDateType.split('-')[0]
  const isDateRange = type === 'pubr'
  let isValid = false

  if (isDateRange) {
    if ((startMonth || endMonth) && !startYear && !endYear) {
      isValid =
        moment(endYear, 'YYYY', true).isValid() &&
        moment(startYear, 'YYYY', true).isValid()
    } else {
      isValid = true
    }
  } else {
    isValid = true
  }

  return isValid
}

export function YearRequiredValidation(val, parent) {
  const { publicationDateType } = parent
  if (!publicationDateType) return false

  const { startMonth, startYear, endMonth, endYear } = val

  const type = publicationDateType.split('-')[0]
  const isDateRange = type === 'pubr'
  let isValid = false

  if (isDateRange) {
    if (endMonth && startYear && !startMonth && !endYear) {
      isValid =
        moment(startMonth, 'MM', true).isValid() &&
        moment(endYear, 'YYYY', true).isValid()
    } else if (!endMonth && !startYear && startMonth && endYear) {
      isValid =
        moment(endMonth, 'MM', true).isValid() &&
        moment(startYear, 'YYYY', true).isValid()
    } else if (endMonth && !startYear && startMonth && endYear) {
      isValid = moment(startYear, 'YYYY', true).isValid()
    } else if (endMonth && startYear && startMonth && !endYear) {
      isValid = moment(endYear, 'YYYY', true).isValid()
    } else {
      isValid = true
    }
  } else {
    isValid = true
  }

  return isValid
}

export function StartMonthRequiredValidation(val, parent) {
  const { publicationDateType } = parent
  if (!publicationDateType) return false

  const { startMonth, startYear, endMonth, endYear } = val

  const type = publicationDateType.split('-')[0]
  const isDateRange = type === 'pubr'
  let isValid = false

  if (isDateRange) {
    if (endMonth && endYear && startYear && !startMonth) {
      isValid = moment(startMonth, 'MM', true).isValid()
    } else {
      isValid = true
    }
  } else {
    isValid = true
  }

  return isValid
}

export function EndMonthRequiredValidation(val, parent) {
  const { publicationDateType } = parent
  if (!publicationDateType) return false

  const { startMonth, startYear, endMonth, endYear } = val

  const type = publicationDateType.split('-')[0]
  const isDateRange = type === 'pubr'
  let isValid = false

  if (isDateRange) {
    if (!endMonth && endYear && startYear && startMonth) {
      isValid = moment(endMonth, 'MM', true).isValid()
    } else {
      isValid = true
    }
  } else {
    isValid = true
  }

  return isValid
}

export function publicationDateRequiredValidation(val, parent) {
  const { publicationDateType } = parent
  const isDateRange = publicationDateType?.split('-')[0] === 'pubr'
  let inValid = false

  if (isDateRange) {
    const { startMonth, startYear, endMonth, endYear } = val

    const startDate = [
      { value: startMonth, pattern: 'MM' },
      { value: startYear, pattern: 'YYYY' },
    ]

    const endDate = [
      { value: endMonth, pattern: 'MM' },
      { value: endYear, pattern: 'YYYY' },
    ]

    const startResults = []
    const startPattern = []

    const endResults = []
    const endPattern = []

    startDate.forEach(element => {
      if (element.value !== null && element.value !== undefined) {
        startResults.push(element.value)
        startPattern.push(element.pattern)
      }
    })

    endDate.forEach(element => {
      if (element.value !== null && element.value !== undefined) {
        endResults.push(element.value)
        endPattern.push(element.pattern)
      }
    })

    if (startMonth || endMonth) {
      return (
        moment(startYear, 'YYYY', true).isValid &&
        moment(endYear, 'YYYY', true).isValid() &&
        moment(endMonth, 'MM', true).isValid() &&
        moment(startMonth, 'MM', true).isValid()
      )
    }

    if (startResults.length > 0) {
      if (endResults.length > 0) {
        return (
          moment(
            startResults.join('-'),
            startPattern.join('-'),
            true,
          ).isValid() &&
          moment(endResults.join('-'), endPattern.join('-'), true).isValid()
        )
      }

      return moment(
        startResults.join('-'),
        startPattern.join('-'),
        true,
      ).isValid()
    }

    return moment(endResults.join('-'), endPattern.join('-'), true).isValid()
  }

  const { day, month, year } = val

  const date = [
    { value: month, pattern: 'MM' },
    { value: day, pattern: 'DD' },
    { value: year, pattern: 'YYYY' },
  ]

  const results = []
  const datePattern = []

  date.forEach(element => {
    if (element.value !== null && element.value !== undefined) {
      results.push(element.value)
      datePattern.push(element.pattern)
    }
  })

  inValid = moment(results.join('-'), datePattern.join('-'), true).isValid()

  return results.length > 0 ? inValid : !inValid
}
