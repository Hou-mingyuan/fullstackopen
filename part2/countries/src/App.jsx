import { useState, useEffect } from 'react'
import axios from 'axios'

const CountryDetails = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const capital = country.capital?.[0]

  useEffect(() => {
    const apiKey = import.meta.env.VITE_SOME_KEY
    if (!apiKey || !capital) return
    axios
      .get(`https://api.openweathermap.org/data/2.5/weather?q=${capital}&appid=${apiKey}&units=metric`)
      .then(response => setWeather(response.data))
      .catch(() => setWeather(null))
  }, [capital])

  return (
    <div>
      <h1>{country.name.common}</h1>
      <p>capital {capital}</p>
      <p>area {country.area}</p>
      <h3>languages:</h3>
      <ul>
        {Object.values(country.languages || {}).map(language => (
          <li key={language}>{language}</li>
        ))}
      </ul>
      <img src={country.flags.png} alt={`flag of ${country.name.common}`} width="200" />
      {weather && (
        <div>
          <h2>Weather in {capital}</h2>
          <p>temperature {weather.main.temp} Celsius</p>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <p>wind {weather.wind.speed} m/s</p>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => setCountries(response.data))
  }, [])

  const filtered = countries.filter(c =>
    c.name.common.toLowerCase().includes(filter.toLowerCase())
  )

  const handleFilter = event => {
    setFilter(event.target.value)
    setSelected(null)
  }

  let content
  if (selected) {
    content = <CountryDetails country={selected} />
  } else if (filtered.length > 10) {
    content = <p>Too many matches, specify another filter</p>
  } else if (filtered.length === 1) {
    content = <CountryDetails country={filtered[0]} />
  } else {
    content = (
      <div>
        {filtered.map(country => (
          <p key={country.cca3}>
            {country.name.common}{' '}
            <button onClick={() => setSelected(country)}>show</button>
          </p>
        ))}
      </div>
    )
  }

  return (
    <div>
      find countries <input value={filter} onChange={handleFilter} />
      {content}
    </div>
  )
}

export default App
