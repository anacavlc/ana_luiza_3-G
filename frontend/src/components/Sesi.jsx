
import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { requisicaoAPI } from '../api'
import Materia from './Materia'

function Sesi() {
  const [materias, setMaterias] = useState([])
  const [materiaSelecionada, setMateriaSelecionada] = useState(null)
  const [usuario, setUsuario] = useState(null)
  const [formulario, setFormulario] = useState(false)
  const [materiaEditando, setMateriaEditando] = useState(null)
  const [nomeMateria, setNomeMateria] = useState('')

  useEffect(() => {
    buscarMaterias()

    supabase.auth.getUser().then(({ data }) => {
      setUsuario(data.user)
    })

    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      setUsuario(sessao?.user ?? null)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  async function buscarMaterias() {
    try {
      const data = await requisicaoAPI('/materias?area=SESI')
      setMaterias(data)
    } catch (erro) {
      console.log('Erro ao buscar matérias:', erro.message)
    }
  }

  function abrirCadastro() {
    setNomeMateria('')
    setMateriaEditando(null)
    setFormulario(true)
  }

  function abrirEdicao(materia) {
    setNomeMateria(materia.nome)
    setMateriaEditando(materia)
    setFormulario(true)
  }

  async function salvarMateria(evento) {
    evento.preventDefault()

    try {
      if (materiaEditando) {
        await requisicaoAPI(`/materias/${materiaEditando.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            nome: nomeMateria
          })
        })
      } else {
        await requisicaoAPI('/materias', {
          method: 'POST',
          body: JSON.stringify({
            nome: nomeMateria,
            area: 'SESI'
          })
        })
      }

      setFormulario(false)
      setNomeMateria('')
      setMateriaEditando(null)
      buscarMaterias()
    } catch (erro) {
      alert('Erro ao salvar matéria: ' + erro.message)
    }
  }

  async function excluirMateria(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir esta matéria?'
    )

    if (!confirmar) return

    try {
      await requisicaoAPI(`/materias/${id}`, {
        method: 'DELETE'
      })

      buscarMaterias()
    } catch (erro) {
      alert('Erro ao excluir matéria: ' + erro.message)
    }
  }

  return (
    <section>
      {materiaSelecionada ? (
        <>
          <button onClick={() => setMateriaSelecionada(null)}>
            ← Voltar às matérias
          </button>

          <Materia
            nome={materiaSelecionada.nome}
            materiaId={materiaSelecionada.id}
          />
        </>
      ) : formulario ? (
        <>
          <button onClick={() => setFormulario(false)}>
            ← Voltar às matérias
          </button>

          <h2>{materiaEditando ? 'Editar matéria' : 'Adicionar matéria'}</h2>

          <form className="form-materia" onSubmit={salvarMateria}>
            <input
              type="text"
              placeholder="Nome da matéria"
              value={nomeMateria}
              onChange={(evento) => setNomeMateria(evento.target.value)}
              required
            />

            <button type="submit">Salvar</button>
            <button type="button" onClick={() => setFormulario(false)}>
              Cancelar
            </button>
          </form>
        </>
      ) : (
        <>
          <h2>Portfólio SESI</h2>
          <p>Minhas áreas do conhecimento.</p>

          {usuario && (
            <button onClick={abrirCadastro}>
              + Adicionar matéria
            </button>
          )}

          <div className="materias">
            {materias.map((materia) => (
              <div
                className="bloco"
                key={materia.id}
                onClick={() => setMateriaSelecionada(materia)}
              >
                <span>{materia.nome} ›</span>

                {usuario && (
                  <div className="acoes-materia">
                    <button
                      onClick={(evento) => {
                        evento.stopPropagation()
                        abrirEdicao(materia)
                      }}
                    >
                      Editar
                    </button>

                    <button
                      onClick={(evento) => {
                        evento.stopPropagation()
                        excluirMateria(materia.id)
                      }}
                    >
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default Sesi
