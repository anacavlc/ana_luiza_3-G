
import express from 'express'

import {
  listarImagens,
  cadastrarImagem,
  excluirImagem
} from '../controllers/imagemController.js'

import { autenticarUsuario } from '../middlewares/autenticarUsuario.js'

const router = express.Router()

// Listar imagens
router.get('/', listarImagens)

// Rotas que exigem autenticação
router.post('/', autenticarUsuario, cadastrarImagem)
router.delete('/:id', autenticarUsuario, excluirImagem)

export default router
