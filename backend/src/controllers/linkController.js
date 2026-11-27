
import { supabase } from '../config/supabase.js'

export async function listarLinks(req, res) {
  const { materia_id } = req.query

  if (!materia_id) {
    return res.status(400).json({
      mensagem: 'O ID da matéria é obrigatório.'
    })
  }

  const { data, error } = await supabase
    .from('links_projetos')
    .select('*')
    .eq('materia_id', materia_id)
    .order('created_at')

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao buscar links.',
      erro: error.message
    })
  }

  res.json(data)
}

export async function cadastrarLink(req, res) {
  const { materia_id, bimestre, titulo, url } = req.body

  if (!materia_id || !titulo?.trim() || !url?.trim()) {
    return res.status(400).json({
      mensagem: 'Matéria, título e URL são obrigatórios.'
    })
  }

  if (
    bimestre != null &&
    ![1, 2, 3, 4].includes(Number(bimestre))
  ) {
    return res.status(400).json({
      mensagem: 'Bimestre inválido.'
    })
  }

  const { data, error } = await req.supabase
    .from('links_projetos')
    .insert({ materia_id, bimestre: bimestre ?? null, titulo, url })
    .select()
    .single()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao cadastrar link.',
      erro: error.message
    })
  }

  res.status(201).json({
    mensagem: 'Link cadastrado com sucesso!',
    link: data
  })
}

export async function excluirLink(req, res) {
  const { data, error } = await req.supabase
    .from('links_projetos')
    .delete()
    .eq('id', req.params.id)
    .select()
    .maybeSingle()

  if (error) {
    return res.status(500).json({
      mensagem: 'Erro ao excluir link.',
      erro: error.message
    })
  }

  if (!data) {
    return res.status(404).json({
      mensagem: 'Link não encontrado.'
    })
  }

  res.json({
    mensagem: 'Link excluído com sucesso!'
  })
}
