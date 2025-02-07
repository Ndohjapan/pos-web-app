import toast from 'react-hot-toast'

const BASE_URL = '/api'

const handleApiError = async (response: Response, api: string) => {
  if (response.status === 401 && api !== '/auth') {
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }

  const data = (await response.json())

  if (data) {
    const message = data.message || 'Something went wrong'
    toast.error(message)
    throw new Error(message)
  } else {
    const message = 'Network error'
    toast.error(message)
    throw new Error(message)
  }

}

export const apiClient = {
  auth: {
    login: async (credentials: { phone: string; password: string }) => {
      const response = await fetch(`${BASE_URL}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      if (!response.ok) {
        return handleApiError(response, "/auth")
      }

      return response.json()
    }
  }
}
