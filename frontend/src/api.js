import axios from "axios"

// The Django API. Change this if the backend is running somewhere else.
const API_URL = "http://localhost:8000"

// The VA facilities API. The key lives in frontend/.env as VITE_VA_API_KEY.
const VA_API_URL = 'https://api.va.gov/services/va_facilities/v1/facilities'
const VA_API_KEY = import.meta.env.VITE_VA_API_KEY || ''

// Shown on the facilities page when there is no VA API key set, so the page
// still has something on it.
const SAMPLE_FACILITIES = [
  {
    id: 'sample-1',
    name: 'Sample VA Medical Center',
    type: 'health',
    address: '123 Veterans Way, Springfield, IL 62701',
    phone: '555-0100',
  },
  {
    id: 'sample-2',
    name: 'Sample Vet Center',
    type: 'vet_center',
    address: '456 Support St, Springfield, IL 62702',
    phone: '555-0101',
  },
]

export function getTokens() {
  const raw = localStorage.getItem("vetbridge_tokens")
  if (!raw) {
    return null
  }
  return JSON.parse(raw)
}

export function saveTokens(tokens) {
  localStorage.setItem("vetbridge_tokens", JSON.stringify(tokens))
}

export function removeTokens() {
  localStorage.removeItem("vetbridge_tokens")
}

// every request that needs a login has to send this header
function authHeader() {
  const tokens = getTokens()
  return { Authorization: "Bearer " + tokens.access }
}

// pulls the message out of the response so the pages can show it
function getErrorMessage(error) {
  if (error.response && error.response.data.error) {
    return error.response.data.error
  }
  if (error.response && error.response.data.detail) {
    return error.response.data.detail
  }
  return "Something went wrong"
}

// ---- auth ---------------------------------------------------------------

export async function register(email, password) {
  try {
    const response = await axios.post(API_URL + '/api/auth/register/', {
      email: email,
      password: password,
    })
    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

export async function confirmEmail(token) {
  try {
    const response = await axios.post(API_URL + '/api/auth/confirm/', { token: token })
    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

export async function login(email, password) {
  try {
    const response = await axios.post(API_URL + '/api/auth/login/', {
      email: email,
      password: password,
    })
    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

export async function logout(refresh) {
  try {
    await axios.post(
      API_URL + '/api/auth/logout/',
      { refresh: refresh },
      { headers: authHeader() },
    )
  } catch (error) {
    // the token was probably expired already, nothing to do about it
    console.log("logout failed", error)
  }
}

export async function getEvents() {
  try {
    const response = await axios.get(API_URL + "/api/events/", { headers: authHeader() })
    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

export async function createEvent(event) {
  try {
    const response = await axios.post(API_URL + '/api/events/', event, {
      headers: authHeader(),
    })
    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

export async function updateEvent(id, event) {
  try {
    const response = await axios.patch(API_URL + '/api/events/' + id + '/', event, {
      headers: authHeader(),
    })
    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

export async function deleteEvent(id) {
  try {
    await axios.delete(API_URL + '/api/events/' + id + '/', { headers: authHeader() })
  } catch (error) {
    throw new Error(getErrorMessage(error))
  }
}

// ---- VA facilities ------------------------------------------------------

// The VA sends back JSON:API, so the fields we want are nested inside
// "attributes". This pulls them out into a flat object the page can render.
function flattenFacility(item) {
  const attributes = item.attributes || {}
  const address = attributes.address || {}
  const physical = address.physical || {}
  const parts = [physical.address_1, physical.city, physical.state, physical.zip]

  return {
    id: item.id,
    name: attributes.name || '',
    type: attributes.facility_type || '',
    address: parts.filter((part) => part).join(', '),
    phone: attributes.phone ? attributes.phone.main : '',
  }
}

// this used to go through Django, keeping it here in case I move it back
// export async function searchFacilities(zip, type) {
//   const response = await axios.get(API_URL + '/api/facilities/search/', {
//     params: { zip: zip, type: type },
//     headers: authHeader(),
//   })
//   return response.data
// }

export async function searchFacilities(zip, type) {
  // no key set, just show the samples
  if (!VA_API_KEY) {
    let results = SAMPLE_FACILITIES
    if (type) {
      results = SAMPLE_FACILITIES.filter((facility) => facility.type === type)
    }
    return { sample: true, results: results }
  }

  const params = {}
  if (zip) {
    params.zip = zip
  }
  if (type) {
    params.type = type
  }

  try {
    const response = await axios.get(VA_API_URL, {
      params: params,
      headers: { apikey: VA_API_KEY },
    })
    const results = response.data.data.map(flattenFacility)
    return { sample: false, results: results }
  } catch (error) {
    console.log('VA API error', error)
    throw new Error('Could not reach the VA facilities API.')
  }
}
