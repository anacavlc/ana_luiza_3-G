
import express from 'express'

import {
  listarMaterias,
  buscarMateriaPorId,
  cadastrarMateria,
  editarMateria,
  excluirMateria
} from '../controllers/materiaController.js'

import { autenticarUsuario } from '../middlewares/autenticarUsuario.js'

const router = express.Router()

// Rotas públicas
router.get('/', listarMaterias)
router.get('/:id', buscarMateriaPorId)

// Rotas que exigem autenticação
router.post('/', autenticarUsuario, cadastrarMateria)
router.put('/:id', autenticarUsuario, editarMateria)
router.delete('/:id', autenticarUsuario, excluirMateria)

export default router
