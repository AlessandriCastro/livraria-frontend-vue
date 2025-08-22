<template>
  <div id="app">
    <header class="app-header">
      <h1>📚 Sistema de Biblioteca</h1>
      <p>Gerencie autores e livros de forma simples</p>
    </header>
    
    <main class="app-main">
      <AuthorList />
    </main>
    
    <footer class="app-footer">
      <p>© 2024 - Sistema de Biblioteca com Django + Vue.js</p>
    </footer>
  </div>
</template>

<script>
import AuthorList from './components/AuthorList.vue'

export default {
  name: 'App',
  components: {
    AuthorList
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
}

.app-header {
  background-color: rgba(255, 255, 255, 0.95);
  text-align: center;
  padding: 30px 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  backdrop-filter: blur(10px);
}

.app-header h1 {
  color: #333;
  font-size: 2.5em;
  margin-bottom: 10px;
  font-weight: 700;
}

.app-header p {
  color: #666;
  font-size: 1.1em;
}

.app-main {
  flex: 1;
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.9);
  margin: 20px;
  border-radius: 15px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
  backdrop-filter: blur(10px);
}

.app-footer {
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  text-align: center;
  padding: 15px;
  backdrop-filter: blur(10px);
}

.app-footer p {
  font-size: 0.9em;
  opacity: 0.8;
}

/* Responsividade */
@media (max-width: 768px) {
  .app-header h1 {
    font-size: 2em;
  }
  
  .app-main {
    margin: 10px;
    padding: 15px;
  }
}
</style>