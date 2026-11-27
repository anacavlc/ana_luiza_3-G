
import { createClient } from '@supabase/supabase-js'

export async function autenticarUsuario(req, res, next) {
  try {
    const autorizacao = req.headers.authorization

    if (!autorizacao || !autorizacao.startsWith('Bearer ')) {
      return res.status(401).json({
        mensagem: 'Token de autenticação não informado.'
      })
    }

    const token = autorizacao.split(' ')[1]

    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      }
    )

    const { data, error } = await supabase.auth.getUser(token)

    if (error || !data.user) {
      return res.status(401).json({
        mensagem: 'Token inválido ou expirado.'
      })
    }

    req.usuario = data.user
    req.supabase = supabase

    next()
  } catch (erro) {
    return res.status(500).json({
      mensagem: 'Erro ao verificar autenticação.',
      erro: erro.message
    })
  }
}
