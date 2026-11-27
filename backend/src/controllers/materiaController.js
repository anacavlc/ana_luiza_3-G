
import { supabase } from '../config/supabase.js'

// LISTAR TODAS AS UNIDADES CURRICULARES
export async function listarMaterias(req, res) {
  const { area } = req.query

  let consulta = supabase
    .from('materias')
    .select('*')
    .order('nome')

  if (area) {
    consulta = consulta.eq('area', area)
  }

  const { data, error } = await consulta

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao buscar unidades curriculares.',
      erro: error.message
    })
  }

  res.status(200).json(data)
}

// BUSCAR UMA UNIDADE CURRICULAR PELO ID
export async function buscarMateriaPorId(req, res) {
  const { id } = req.params

  const { data, error } = await supabase
    .from('materias')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao buscar unidade curricular.',
      erro: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      mensagem: 'Unidade curricular não encontrada.'
    })
  }

  res.status(200).json(data)
}

// CADASTRAR UMA UNIDADE CURRICULAR
export async function cadastrarMateria(req, res) {
  const { nome, area } = req.body

  if (!nome || !area) {
    return res.status(400).json({
      mensagem: 'Nome e área são obrigatórios.'
    })
  }

  if (!['SESI', 'SENAI'].includes(area)) {
    return res.status(400).json({
      mensagem: 'A área deve ser SESI ou SENAI.'
    })
  }

  const { data, error } = await req.supabase
    .from('materias')
    .insert({ nome, area })
    .select()
    .single()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao cadastrar unidade curricular.',
      erro: error.message
    })
  }

  res.status(201).json({
    mensagem: 'Unidade curricular cadastrada com sucesso!',
    materia: data
  })
}

// EDITAR UMA UNIDADE CURRICULAR
export async function editarMateria(req, res) {
  const { id } = req.params
  const { nome } = req.body

  if (!nome) {
    return res.status(400).json({
      mensagem: 'O nome é obrigatório.'
    })
  }

  const { data, error } = await req.supabase
    .from('materias')
    .update({ nome })
    .eq('id', id)
    .select()
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao editar unidade curricular.',
      erro: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      mensagem: 'Unidade curricular não encontrada.'
    })
  }

  res.status(200).json({
    mensagem: 'Unidade curricular atualizada com sucesso!',
    materia: data
  })
}

// EXCLUIR UMA UNIDADE CURRICULAR
export async function excluirMateria(req, res) {
  const { id } = req.params

  const { data, error } = await req.supabase
    .from('materias')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao excluir unidade curricular.',
      erro: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      mensagem: 'Unidade curricular não encontrada.'
    })
  }

  res.status(200).json({
    mensagem: 'Unidade curricular excluída com sucesso!'
  })
}
