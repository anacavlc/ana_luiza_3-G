
import { supabase } from '../config/supabase.js'

export async function listarImagens(req, res) {
  const { materia_id } = req.query

  if (!materia_id) {
    return res.status(400).json({
      mensagem: 'O ID da matéria é obrigatório.'
    })
  }

  const { data, error } = await supabase
    .from('imagens_projetos')
    .select('*')
    .eq('materia_id', materia_id)
    .order('created_at')

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao buscar imagens.',
      erro: error.message
    })
  }

  res.json(data)
}

export async function cadastrarImagem(req, res) {
  const { materia_id, bimestre, url, caminho } = req.body

  if (!materia_id || !url?.trim() || !caminho?.trim()) {
    return res.status(400).json({
      mensagem: 'Matéria, URL e caminho da imagem são obrigatórios.'
    })
  }

  if (bimestre != null && ![1, 2, 3, 4].includes(Number(bimestre))) {
    return res.status(400).json({
      mensagem: 'Bimestre inválido.'
    })
  }

  const { data, error } = await req.supabase
    .from('imagens_projetos')
    .insert({ materia_id, bimestre: bimestre ?? null, url, caminho })
    .select()
    .single()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao cadastrar imagem.',
      erro: error.message
    })
  }

  res.status(201).json({
    mensagem: 'Imagem cadastrada com sucesso!',
    imagem: data
  })
}

export async function excluirImagem(req, res) {
  const { id } = req.params

  const { data: imagem, error } = await req.supabase
    .from('imagens_projetos')
    .select('caminho')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao buscar imagem.',
      erro: error.message
    })
  }

  if (!imagem) {
    return res.status(404).json({
      mensagem: 'Imagem não encontrada.'
    })
  }

  const { error: erroStorage } = await req.supabase.storage
    .from('projetos')
    .remove([imagem.caminho])

  if (erroStorage) {
    return res.status(500).json({
      mensagem: 'Erro ao excluir arquivo da imagem.',
      erro: erroStorage.message
    })
  }

  const { error: erroExclusao } = await req.supabase
    .from('imagens_projetos')
    .delete()
    .eq('id', id)

  if (erroExclusao) {
    return res.status(500).json({
      mensagem: 'Arquivo excluído, mas houve um erro ao excluir o registro.',
      erro: erroExclusao.message
    })
  }

  res.json({
    mensagem: 'Imagem excluída com sucesso!'
  })
}
