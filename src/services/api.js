import axios from 'axios'

// URL base da sua API Django
const API_BASE_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000/api'

// Criar instância do axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Serviços para Autores
export const authorService = {
  // Listar todos os autores
  getAll(params = {}) {
    return api.get('/authors/', { params })
  },
  
  // Buscar autor por ID
  getById(id) {
    return api.get(`/authors/${id}/`)
  },
  
  // Criar novo autor
  create(author) {
    return api.post('/authors/', author)
  },
  
  // Atualizar autor
  update(id, author) {
    return api.patch(`/authors/${id}/`, author)
  },
  
  // Deletar autor
  delete(id) {
    return api.delete(`/authors/${id}/`)
  },
  
  // Top 5 autores
  getTop5() {
    return api.get('/authors/top-5/')
  }
}

// Exportar a instância do axios também
export default api