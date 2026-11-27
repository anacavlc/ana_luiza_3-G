
import { supabase } from '../config/supabase.js'

// LISTAR CONTEÚDOS DE UMA MATÉRIA
export async function listarConteudos(req, res) {
  const { materia_id } = req.query

  if (!materia_id) {
    return res.status(400).json({
      mensagem: 'O ID da matéria é obrigatório.'
    })
  }

  const { data, error } = await supabase
    .from('conteudos')
    .select('*')
    .eq('materia_id', materia_id)
    .order('created_at')

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao buscar conteúdos.',
      erro: error.message
    })
  }

  res.status(200).json(data)
}

// CADASTRAR CONTEÚDO
export async function cadastrarConteudo(req, res) {
  const { materia_id, secao, bimestre, conteudo } = req.body

  if (!materia_id || !secao || typeof conteudo !== 'string' || !conteudo.trim()) {
    return res.status(400).json({
      mensagem: 'Matéria, seção e conteúdo são obrigatórios.'
    })
  }

  if (
    bimestre !== null &&
    bimestre !== undefined &&
    ![1, 2, 3, 4].includes(Number(bimestre))
  ) {
    return res.status(400).json({
      mensagem: 'Bimestre inválido.'
    })
  }

  const { data, error } = await req.supabase
    .from('conteudos')
    .insert({
      materia_id,
      secao,
      bimestre: bimestre ?? null,
      conteudo
    })
    .select()
    .single()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao cadastrar conteúdo.',
      erro: error.message
    })
  }

  res.status(201).json({
    mensagem: 'Conteúdo cadastrado com sucesso!',
    conteudo: data
  })
}

// EDITAR CONTEÚDO
export async function editarConteudo(req, res) {
  const { id } = req.params
  const { conteudo } = req.body

  if (typeof conteudo !== 'string' || !conteudo.trim()) {
    return res.status(400).json({
      mensagem: 'O conteúdo é obrigatório.'
    })
  }

  const { data, error } = await req.supabase
    .from('conteudos')
    .update({ conteudo })
    .eq('id', id)
    .select()
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao editar conteúdo.',
      erro: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      mensagem: 'Conteúdo não encontrado.'
    })
  }

  res.status(200).json({
    mensagem: 'Conteúdo atualizado com sucesso!',
    conteudo: data
  })
}

// EXCLUIR CONTEÚDO
export async function excluirConteudo(req, res) {
  const { id } = req.params

  const { data, error } = await req.supabase
    .from('conteudos')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao excluir conteúdo.',
      erro: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      mensagem: 'Conteúdo não encontrado.'
    })
  }

  res.status(200).json({
    mensagem: 'Conteúdo excluído com sucesso!'
  })
}
