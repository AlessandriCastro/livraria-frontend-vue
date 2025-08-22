<template>
  <div class="author-container">
    <h2>📚 Gerenciar Autores</h2>
    
    <!-- Botões de ação -->
    <div class="action-buttons">
      <button @click="loadAuthors" class="btn btn-primary">
        🔄 Recarregar Autores
      </button>
      <button @click="getTop5Authors" class="btn btn-info">
        🏆 Ver Top 5 Autores
      </button>
      <button v-if="!showForm" @click="showCreateForm" class="btn btn-success">
        ➕ Criar Novo Autor
      </button>
    </div>
    
    <!-- Filtros -->
    <div class="filters">
      <h3>🔍 Filtros</h3>
      <div class="filter-row">
        <input 
          v-model="filters.nome" 
          @input="loadAuthors"
          placeholder="Filtrar por nome" 
          class="filter-input"
        />
        <input 
          v-model="filters.email" 
          @input="loadAuthors"
          placeholder="Filtrar por email" 
          class="filter-input"
        />
        <input 
          v-model="filters.nacionalidade" 
          @input="loadAuthors"
          placeholder="Filtrar por nacionalidade" 
          class="filter-input"
        />
        <button @click="clearFilters" class="btn btn-secondary">
          🧹 Limpar Filtros
        </button>
      </div>
    </div>
    
    <!-- Loading -->
    <div v-if="loading" class="loading">
      ⏳ Carregando autores...
    </div>
    
    <!-- Mensagem de erro -->
    <div v-if="error" class="error">
      ❌ {{ error }}
    </div>
    
    <!-- Lista de autores -->
    <div v-if="!loading && authors.length > 0" class="authors-grid">
      <div v-for="author in authors" :key="author.id" class="author-card">
        <div class="author-header">
          <h3>👤 {{ author.nome }}</h3>
          <span class="author-id">#{{ author.id }}</span>
        </div>
        
        <div class="author-info">
          <p><strong>📧 Email:</strong> {{ author.email || 'Não informado' }}</p>
          <p><strong>🌍 Nacionalidade:</strong> {{ author.nacionalidade || 'Não informado' }}</p>
          <p><strong>🎂 Aniversário:</strong> {{ formatDate(author.aniversario) || 'Não informado' }}</p>
        </div>
        
        <div class="author-actions">
          <button @click="editAuthor(author)" class="btn btn-edit">
            ✏️ Editar
          </button>
          <button @click="deleteAuthor(author.id)" class="btn btn-delete">
            🗑️ Deletar
          </button>
        </div>
      </div>
    </div>
    
    <!-- Mensagem quando não há autores -->
    <div v-if="!loading && authors.length === 0" class="no-data">
      📝 Nenhum autor encontrado. 
      <button @click="showCreateForm" class="btn btn-success">
        Criar o primeiro autor
      </button>
    </div>
    
    <!-- Formulário para criar/editar autor -->
    <div v-if="showForm" class="form-overlay" @click="closeFormOnOverlayClick">
      <div 
        class="form-container" 
        @click.stop
      >
        <h3>{{ editingAuthor ? '✏️ Editar' : '➕ Criar' }} Autor</h3>
        
        <form @submit.prevent="saveAuthor">
          <div class="form-group">
            <label>Nome *</label>
            <input 
              v-model="currentAuthor.nome" 
              placeholder="Digite o nome do autor" 
              required
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label>Email *</label>
            <input 
              v-model="currentAuthor.email" 
              placeholder="Digite o email" 
              type="email"
              required
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label>Nacionalidade</label>
            <input 
              v-model="currentAuthor.nacionalidade" 
              placeholder="Digite a nacionalidade"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label>Data de Aniversário</label>
            <input 
              v-model="currentAuthor.aniversario" 
              type="date"
              class="form-input"
            />
          </div>
          
          <div class="form-actions">
            <button type="submit" class="btn btn-success" :disabled="saving">
              {{ saving ? '⏳ Salvando...' : '💾 Salvar' }}
            </button>
            <button type="button" @click="cancelForm" class="btn btn-secondary">
              ❌ Cancelar
            </button>
          </div>
        </form>
        
        <!-- Erros de validação -->
        <div v-if="validationErrors" class="validation-errors">
          <h4>⚠️ Erros de validação:</h4>
          <ul>
            <li v-for="(errors, field) in validationErrors" :key="field">
              <strong>{{ field }}:</strong> {{ Array.isArray(errors) ? errors.join(', ') : errors }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { authorService } from '@/services/api'

export default {
  name: 'AuthorList',
  data() {
    return {
      authors: [],
      loading: false,
      error: null,
      showForm: false,
      editingAuthor: false,
      saving: false,
      validationErrors: null,
      filters: {
        nome: '',
        email: '',
        nacionalidade: ''
      },
      currentAuthor: {
        nome: '',
        email: '',
        nacionalidade: '',
        aniversario: ''
      }
    }
  },
  
  mounted() {
    this.loadAuthors()
  },
  
  methods: {
    // Carregar todos os autores com filtros
    async loadAuthors() {
      try {
        this.loading = true
        this.error = null
        
        // Criar parâmetros de filtro (apenas os que têm valor)
        const params = {}
        Object.keys(this.filters).forEach(key => {
          if (this.filters[key]) {
            params[key] = this.filters[key]
          }
        })
        
        const response = await authorService.getAll()
        this.authors = response.data
        
        // Aplicar filtros localmente (já que sua API pode não ter todos os filtros)
        if (Object.keys(params).length > 0) {
          this.authors = this.authors.filter(author => {
            return Object.keys(params).every(key => {
              return author[key] && 
                     author[key].toLowerCase().includes(params[key].toLowerCase())
            })
          })
        }
        
      } catch (error) {
        console.error('Erro ao carregar autores:', error)
        this.error = 'Erro ao carregar autores. Verifique se a API Django está rodando.'
      } finally {
        this.loading = false
      }
    },
    
    // Buscar top 5 autores
    async getTop5Authors() {
      try {
        this.loading = true
        this.error = null
        const response = await authorService.getTop5()
        this.authors = response.data
      } catch (error) {
        console.error('Erro ao carregar top 5:', error)
        this.error = 'Erro ao carregar top 5 autores'
      } finally {
        this.loading = false
      }
    },
    
    // Limpar filtros
    clearFilters() {
      this.filters = {
        nome: '',
        email: '',
        nacionalidade: ''
      }
      this.loadAuthors()
    },
    
    // Mostrar formulário de criação
    showCreateForm() {
      this.showForm = true
      this.editingAuthor = false
      this.validationErrors = null
      this.currentAuthor = {
        nome: '',
        email: '',
        nacionalidade: '',
        aniversario: ''
      }
    },
    
    // Editar autor
    editAuthor(author) {
      this.showForm = true
      this.editingAuthor = true
      this.validationErrors = null
      this.currentAuthor = { ...author }
    },
    
    // Salvar autor (criar ou atualizar)
    async saveAuthor() {
      try {
        this.saving = true
        this.validationErrors = null
        
        if (this.editingAuthor) {
          // Atualizar
          await authorService.update(this.currentAuthor.id, this.currentAuthor)
          alert('✅ Autor atualizado com sucesso!')
        } else {
          // Criar
          await authorService.create(this.currentAuthor)
          alert('✅ Autor criado com sucesso!')
        }
        
        this.cancelForm()
        this.loadAuthors() // Recarregar lista
      } catch (error) {
        console.error('Erro ao salvar autor:', error)
        
        // Mostrar erros de validação
        if (error.response && error.response.data) {
          this.validationErrors = error.response.data
        } else {
          alert('❌ Erro ao salvar autor')
        }
      } finally {
        this.saving = false
      }
    },
    
    // Deletar autor
    async deleteAuthor(id) {
      if (confirm('🗑️ Tem certeza que deseja deletar este autor?')) {
        try {
          await authorService.delete(id)
          alert('✅ Autor deletado com sucesso!')
          this.loadAuthors() // Recarregar lista
        } catch (error) {
          console.error('Erro ao deletar autor:', error)
          alert('❌ Erro ao deletar autor')
        }
      }
    },
    
    // Cancelar formulário
    cancelForm() {
      this.showForm = false
      this.editingAuthor = false
      this.validationErrors = null
    },
    
    // Formatar data
    formatDate(dateString) {
      if (!dateString) return null
      const date = new Date(dateString)
      return date.toLocaleDateString('pt-BR')
    },

    // Fechar formulário ao clicar fora do modal
    closeFormOnOverlayClick(event) {
      if (event.target.classList.contains('form-overlay')) {
        this.cancelForm()
      }
    }
  }
}
</script>

<style scoped>
.author-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.action-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.3s;
}

.btn-primary { background-color: #007bff; color: white; }
.btn-primary:hover { background-color: #0056b3; }

.btn-info { background-color: #17a2b8; color: white; }
.btn-info:hover { background-color: #138496; }

.btn-success { background-color: #28a745; color: white; }
.btn-success:hover { background-color: #1e7e34; }

.btn-secondary { background-color: #6c757d; color: white; }
.btn-secondary:hover { background-color: #545b62; }

.btn-edit { background-color: #ffc107; color: black; }
.btn-edit:hover { background-color: #e0a800; }

.btn-delete { background-color: #dc3545; color: white; }
.btn-delete:hover { background-color: #c82333; }

.filters {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 5px;
  margin-bottom: 20px;
}

.filter-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.filter-input {
  flex: 1;
  min-width: 200px;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 3px;
}

.loading, .error, .no-data {
  text-align: center;
  padding: 20px;
  margin: 20px 0;
  border-radius: 5px;
}

.loading {
  background-color: #d1ecf1;
  color: #0c5460;
}

.error {
  background-color: #f8d7da;
  color: #721c24;
}

.no-data {
  background-color: #fff3cd;
  color: #856404;
}

.authors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.author-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s;
}

.author-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.author-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.author-header h3 {
  margin: 0;
  color: #333;
}

.author-id {
  background-color: #e9ecef;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.8em;
  color: #6c757d;
}

.author-info p {
  margin: 8px 0;
  color: #555;
}

.author-actions {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
  box-sizing: border-box;
}

.form-container {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  width: 100%;
  max-width: 500px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  position: relative;
  animation: modalSlideIn 0.3s ease-out;
  /* Usar flexbox para centralização perfeita */
  flex-shrink: 0;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Garantir que o modal seja sempre visível */
.form-overlay {
  scroll-behavior: auto;
}

.form-container {
  scroll-margin: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.form-input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
}

.validation-errors {
  margin-top: 20px;
  padding: 15px;
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 4px;
  color: #721c24;
}

.validation-errors ul {
  margin: 10px 0 0 0;
  padding-left: 20px;
}

@media (max-width: 768px) {
  .action-buttons, .filter-row, .author-actions, .form-actions {
    flex-direction: column;
  }
  
  .filter-input {
    min-width: 100%;
  }
  
  .authors-grid {
    grid-template-columns: 1fr;
  }
  
  .form-overlay {
    padding: 10px;
  }
  
  .form-container {
    padding: 20px;
    max-height: calc(100vh - 20px);
  }
}
</style>