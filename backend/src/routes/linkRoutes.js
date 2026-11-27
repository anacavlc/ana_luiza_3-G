
import express from 'express'

import {
  listarLinks,
  cadastrarLink,
  excluirLink
} from '../controllers/linkController.js'

import { autenticarUsuario } from '../middlewares/autenticarUsuario.js'

const router = express.Router()

// Listar links
router.get('/', listarLinks)

// Rotas que exigem autenticação
router.post('/', autenticarUsuario, cadastrarLink)
router.delete('/:id', autenticarUsuario, excluirLink)

export default router
