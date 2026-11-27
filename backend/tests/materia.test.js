
import { describe, it, expect } from 'vitest'
import request from 'supertest'

const api = request('http://localhost:3333')

describe('Testes das matérias', () => {
  it('Deve listar as matérias', async () => {
    const resposta = await api.get('/materias')

    expect(resposta.status).toBe(200)
    expect(Array.isArray(resposta.body)).toBe(true)
  })

  it('Não deve cadastrar sem login', async () => {
    const resposta = await api.post('/materias').send({
      nome: 'Matéria de teste',
      area: 'SESI'
    })

    expect(resposta.status).toBe(401)
  })

  it('Deve buscar uma matéria pelo ID', async () => {
    const lista = await api.get('/materias')

    if (lista.body.length === 0) return

    const id = lista.body[0].id
    const resposta = await api.get(`/materias/${id}`)

    expect(resposta.status).toBe(200)
    expect(resposta.body.id).toBe(id)
  })

  it('Deve retornar 404 para uma matéria inexistente', async () => {
    const resposta = await api.get('/materias/999999999')

    expect(resposta.status).toBe(404)
  })
})
