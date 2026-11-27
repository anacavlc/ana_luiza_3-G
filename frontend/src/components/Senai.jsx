
import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { requisicaoAPI } from '../api'
import Materia from './Materia'

function Senai() {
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
      const data = await requisicaoAPI('/materias?area=SENAI')
      setMaterias(data)
    } catch (erro) {
      console.log('Erro ao buscar unidades curriculares:', erro.message)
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
            area: 'SENAI'
          })
        })
      }

      setFormulario(false)
      setNomeMateria('')
      setMateriaEditando(null)
      buscarMaterias()
    } catch (erro) {
      alert('Erro ao salvar unidade curricular: ' + erro.message)
    }
  }

  async function excluirMateria(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir esta unidade curricular?'
    )

    if (!confirmar) return

    try {
      await requisicaoAPI(`/materias/${id}`, {
        method: 'DELETE'
      })

      buscarMaterias()
    } catch (erro) {
      alert('Erro ao excluir unidade curricular: ' + erro.message)
    }
  }

  return (
    <section>
      {materiaSelecionada ? (
        <>
          <button onClick={() => setMateriaSelecionada(null)}>
            ← Voltar às unidades curriculares
          </button>

          <Materia
            nome={materiaSelecionada.nome}
            materiaId={materiaSelecionada.id}
            modo="anual"
          />
        </>
      ) : formulario ? (
        <>
          <button onClick={() => setFormulario(false)}>
            ← Voltar às unidades curriculares
          </button>

          <h2>
            {materiaEditando
              ? 'Editar unidade curricular'
              : 'Adicionar unidade curricular'}
          </h2>

          <form className="form-materia" onSubmit={salvarMateria}>
            <input
              type="text"
              placeholder="Nome da unidade curricular"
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
          <h2>Portfólio SENAI</h2>
          <p>Minhas unidades curriculares.</p>

          {usuario && (
            <button onClick={abrirCadastro}>
              + Adicionar unidade curricular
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

export default Senai
