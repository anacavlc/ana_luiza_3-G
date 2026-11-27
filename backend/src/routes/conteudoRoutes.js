
import express from 'express'

import {
  listarConteudos,
  cadastrarConteudo,
  editarConteudo,
  excluirConteudo
} from '../controllers/conteudoController.js'

import { autenticarUsuario } from '../middlewares/autenticarUsuario.js'

const router = express.Router()

// Listar conteúdos
router.get('/', listarConteudos)

// Rotas que exigem autenticação
router.post('/', autenticarUsuario, cadastrarConteudo)
router.put('/:id', autenticarUsuario, editarConteudo)
router.delete('/:id', autenticarUsuario, excluirConteudo)

export default router
