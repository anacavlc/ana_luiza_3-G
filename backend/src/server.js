
import express from 'express'
import cors from 'cors'
import 'dotenv/config'

import { supabase } from './config/supabase.js'

import materiaRoutes from './routes/materiaRoutes.js'
import conteudoRoutes from './routes/conteudoRoutes.js'
import linkRoutes from './routes/linkRoutes.js'
import imagemRoutes from './routes/imagemRoutes.js'

const app = express()

app.use(cors())
app.use(express.json())

// Rota inicial
app.get('/', (req, res) => {
  res.json({
    mensagem: 'Backend do Portfólio SESI/SENAI funcionando!'
  })
})

// Testar conexão com Supabase
app.get('/teste-supabase', async (req, res) => {
  const { error } = await supabase
    .from('materias')
    .select('id')
    .limit(1)

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao conectar com o Supabase.',
      erro: error.message
    })
  }

  res.json({
    mensagem: 'Backend conectado ao Supabase com sucesso!'
  })
})

// Rotas da API
app.use('/materias', materiaRoutes)
app.use('/conteudos', conteudoRoutes)
app.use('/links', linkRoutes)
app.use('/imagens', imagemRoutes)

const PORT = 3333

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`)
})
